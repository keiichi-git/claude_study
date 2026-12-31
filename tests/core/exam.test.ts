import { describe, expect, it } from 'vitest';
import { getDomains, getExam, getTotalWeight, hasValidWeights } from '../../src/core/exam';
import type { Exam } from '../../src/core/types';
import { EXAMS } from '../../src/data/exams';

function examWithWeights(weights: readonly number[]): Exam {
  return {
    examId: 'sample',
    code: 'SAMPLE',
    name: '架空の試験',
    guideVersion: '1.0',
    questionCount: 10,
    scoredQuestionCount: 8,
    durationMinutes: 30,
    passingScore: 720,
    domains: weights.map((weight, i) => ({ id: `d${i + 1}`, name: `分野${i + 1}`, weight })),
  };
}

describe('CCAO-F の試験定義', () => {
  it('試験メタ情報が仕様どおりである', () => {
    expect(getExam(EXAMS, 'ccao-f')).toMatchObject({
      examId: 'ccao-f',
      code: 'CCAO-F',
      questionCount: 70,
      scoredQuestionCount: 60,
      durationMinutes: 120,
      passingScore: 720,
    });
  });

  it('6 ドメインが ID 順に仕様の出題比率を持つ', () => {
    expect(getDomains(EXAMS, 'ccao-f').map((d) => [d.id, d.weight])).toEqual([
      ['d1', 15],
      ['d2', 20],
      ['d3', 15],
      ['d4', 18],
      ['d5', 15],
      ['d6', 17],
    ]);
  });

  it('出題比率の合計が 100% である', () => {
    const exam = getExam(EXAMS, 'ccao-f');
    expect(exam).toBeDefined();
    if (!exam) return;
    expect(getTotalWeight(exam)).toBe(100);
    expect(hasValidWeights(exam)).toBe(true);
  });
});

describe('試験の取得', () => {
  it('未知の試験 ID では undefined と空のドメイン一覧を返す', () => {
    expect(getExam(EXAMS, 'unknown')).toBeUndefined();
    expect(getDomains(EXAMS, 'unknown')).toEqual([]);
  });
});

describe('出題比率の検証', () => {
  it('合計が 100 で全て正なら有効', () => {
    expect(hasValidWeights(examWithWeights([60, 40]))).toBe(true);
  });

  it('浮動小数の誤差は許容する', () => {
    expect(hasValidWeights(examWithWeights([14.1, 30.2, 55.7]))).toBe(true);
  });

  it.each([
    ['合計が 99', [50, 49]],
    ['合計が 101', [50, 51]],
    ['ドメインがない', []],
    ['0 の比率がある', [100, 0]],
    ['負の比率がある', [110, -10]],
  ])('%s場合は無効', (_label, weights) => {
    expect(hasValidWeights(examWithWeights(weights))).toBe(false);
  });
});
