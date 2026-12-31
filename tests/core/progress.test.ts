import { describe, expect, it } from 'vitest';
import { getLatestAnswers, rankDomainsByPriority, summarizeDomains } from '../../src/core/progress';
import type { AnswerRecord, Exam } from '../../src/core/types';

const exam: Exam = {
  examId: 'sample',
  code: 'SAMPLE',
  name: '架空の試験',
  guideVersion: '1.0',
  questionCount: 10,
  scoredQuestionCount: 8,
  durationMinutes: 30,
  passingScore: 720,
  domains: [
    { id: 'd1', name: '分野1', weight: 20 },
    { id: 'd2', name: '分野2', weight: 50 },
    { id: 'd3', name: '分野3', weight: 30 },
  ],
};

function answer(
  questionId: string,
  domainId: string,
  isCorrect: boolean,
  answeredAt = 1,
  examId = 'sample',
): AnswerRecord {
  return {
    questionId,
    examId,
    domainId,
    selectedIndexes: [isCorrect ? 0 : 1],
    isCorrect,
    answeredAt,
    studyDate: '2026-12-01',
  };
}

describe('最新の解答', () => {
  it('配列の順に関係なく問題ごとに解答時刻が最大のものを採用する', () => {
    const newest = answer('q1', 'd1', true, 300);
    const other = answer('q2', 'd1', false, 50);
    const latest = getLatestAnswers([newest, answer('q1', 'd1', false, 100), other]);
    expect(latest.size).toBe(2);
    expect(latest.get('q1')).toEqual(newest);
    expect(latest.get('q2')).toEqual(other);
  });

  it('同時刻なら配列で後のものを採用する', () => {
    const latest = getLatestAnswers([answer('q1', 'd1', true, 100), answer('q1', 'd1', false, 100)]);
    expect(latest.get('q1')?.isCorrect).toBe(false);
  });

  it('解答がなければ空', () => {
    expect(getLatestAnswers([]).size).toBe(0);
  });
});

describe('ドメイン別集計', () => {
  it('解答がなくても全ドメインを定義順に返し、正答率は null', () => {
    expect(summarizeDomains(exam, [])).toEqual(
      ['d1', 'd2', 'd3'].map((domainId) => ({ domainId, answeredCount: 0, correctCount: 0, accuracy: null })),
    );
  });

  it('同じ問題は最新の結果で 1 問として数え、他の試験の解答は無視する', () => {
    const result = summarizeDomains(exam, [
      answer('q1', 'd1', true, 200),
      answer('q1', 'd1', false, 100),
      answer('q2', 'd1', false, 100),
      answer('q3', 'd2', true, 100),
      answer('q3', 'd2', false, 200),
      answer('x1', 'd3', true, 100, 'other-exam'),
    ]);
    expect(result).toEqual([
      { domainId: 'd1', answeredCount: 2, correctCount: 1, accuracy: 0.5 },
      { domainId: 'd2', answeredCount: 1, correctCount: 0, accuracy: 0 },
      { domainId: 'd3', answeredCount: 0, correctCount: 0, accuracy: null },
    ]);
  });
});

describe('優先して学ぶドメイン', () => {
  it('未解答なら出題比率の大きい順になる', () => {
    expect(rankDomainsByPriority(exam, [])).toEqual([
      { domainId: 'd2', score: 50 },
      { domainId: 'd3', score: 30 },
      { domainId: 'd1', score: 20 },
    ]);
  });

  it('出題比率×伸びしろの降順になる', () => {
    const ranking = rankDomainsByPriority(exam, [
      answer('q1', 'd2', true),
      answer('q2', 'd2', true),
      answer('q3', 'd2', true),
      answer('q4', 'd2', true),
      answer('q5', 'd2', false), // 50 * 0.2 = 10
      answer('q6', 'd3', true),
      answer('q7', 'd3', false), // 30 * 0.5 = 15
    ]);
    expect(ranking.map((r) => r.domainId)).toEqual(['d1', 'd3', 'd2']);
    expect(ranking.map((r) => r.score)).toEqual([20, expect.closeTo(15), expect.closeTo(10)]);
  });

  it('復習して最新が正解になれば優先度が下がる', () => {
    const ranking = rankDomainsByPriority(exam, [
      answer('q1', 'd2', false, 100),
      answer('q1', 'd2', true, 200),
    ]);
    expect(ranking.map((r) => r.domainId)).toEqual(['d3', 'd1', 'd2']);
    expect(ranking[2]?.score).toBe(0);
  });

  it('同点は試験定義の順になる', () => {
    const tied: Exam = {
      ...exam,
      domains: [
        { id: 'b', name: '分野B', weight: 25 },
        { id: 'c', name: '分野C', weight: 50 },
        { id: 'a', name: '分野A', weight: 25 },
      ],
    };
    expect(rankDomainsByPriority(tied, []).map((r) => r.domainId)).toEqual(['c', 'b', 'a']);
  });

  it('他の試験の解答は無視する', () => {
    const ranking = rankDomainsByPriority(exam, [answer('x1', 'd2', true, 1, 'other-exam')]);
    expect(ranking[0]).toEqual({ domainId: 'd2', score: 50 });
  });
});
