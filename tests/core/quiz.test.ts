import { describe, expect, it } from 'vitest';
import { selectQuestions, shuffle, type QuizMode } from '../../src/core/quiz';
import type { AnswerRecord, Question, ReviewFlag } from '../../src/core/types';

/** 再現できるシード付き乱数（mulberry32） */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);

function question(id: string, domainId = 'd1', examId = 'ccao-f'): Question {
  return {
    id,
    examId,
    domainId,
    text: `架空の問題 ${id}`,
    choices: ['ア', 'イ', 'ウ', 'エ'],
    correctIndexes: [0],
    explanation: '架空の解説',
  };
}

function answer(questionId: string, isCorrect: boolean, answeredAt = 1): AnswerRecord {
  return {
    questionId,
    examId: 'ccao-f',
    domainId: 'd1',
    selectedIndexes: [isCorrect ? 0 : 1],
    isCorrect,
    answeredAt,
    studyDate: '2026-12-01',
  };
}

const questions: Question[] = [
  question('q1'),
  question('q2'),
  question('q3'),
  question('q4'),
  question('q5'),
  question('q6', 'd2'),
  question('x1', 'd1', 'other-exam'),
];

function select(
  overrides: {
    domainId?: string;
    mode?: QuizMode;
    count?: number;
    answers?: readonly AnswerRecord[];
    reviewFlags?: readonly ReviewFlag[];
    rng?: () => number;
  } = {},
): string[] {
  return selectQuestions({
    questions,
    examId: 'ccao-f',
    mode: 'drill',
    count: 10,
    answers: [],
    reviewFlags: [],
    rng: seeded(1),
    ...overrides,
  }).map((q) => q.id);
}

const sorted = (ids: readonly string[]) => [...ids].sort();

describe('シャッフル', () => {
  const items = [1, 2, 3, 4, 5, 6, 7, 8];

  it('入力を変更せず、同じ要素を持つ配列を返す', () => {
    const input = [...items];
    const result = shuffle(input, seeded(3));
    expect(input).toEqual(items);
    expect(result).not.toBe(input);
    expect([...result].sort((a, b) => a - b)).toEqual(items);
  });

  it('同じシードなら同じ並びになる', () => {
    expect(shuffle(items, seeded(7))).toEqual(shuffle(items, seeded(7)));
  });

  it('シードによって並びが変わる', () => {
    const orders = new Set(SEEDS.map((s) => shuffle(items, seeded(s)).join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('rng を省略でき、空配列も扱える', () => {
    expect([...shuffle(items)].sort((a, b) => a - b)).toEqual(items);
    expect(shuffle([])).toEqual([]);
  });
});

describe('出題の絞り込みと問数', () => {
  it('ドメイン省略時は指定した試験の全ドメインから重複なく選ぶ', () => {
    expect(sorted(select())).toEqual(['q1', 'q2', 'q3', 'q4', 'q5', 'q6']);
  });

  it('ドメイン指定時はそのドメインだけを選び、他の試験は含めない', () => {
    expect(sorted(select({ domainId: 'd1' }))).toEqual(['q1', 'q2', 'q3', 'q4', 'q5']);
    expect(select({ domainId: 'd2' })).toEqual(['q6']);
  });

  it('指定した問数だけ重複なく返す', () => {
    const ids = select({ count: 3 });
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
  });

  it.each([0, -1])('問数が %i なら空配列', (count) => {
    expect(select({ count })).toEqual([]);
  });

  it('該当する問題がなければ空配列', () => {
    expect(select({ domainId: 'd9' })).toEqual([]);
  });

  it('同じシードなら同じ出題、シードによって並びが変わる', () => {
    expect(select({ rng: seeded(5) })).toEqual(select({ rng: seeded(5) }));
    const orders = new Set(SEEDS.map((s) => select({ rng: seeded(s) }).join()));
    expect(orders.size).toBeGreaterThan(1);
  });
});

describe('通常ドリル', () => {
  const answers = [answer('q1', true), answer('q2', false), answer('q3', true)];

  it('未解答の問題を先に選ぶ', () => {
    for (const s of SEEDS) {
      expect(sorted(select({ domainId: 'd1', count: 2, answers, rng: seeded(s) }))).toEqual(['q4', 'q5']);
    }
  });

  it('未解答が足りなければ解答済みで補う', () => {
    for (const s of SEEDS) {
      const ids = select({ domainId: 'd1', count: 4, answers, rng: seeded(s) });
      expect(sorted(ids.slice(0, 2))).toEqual(['q4', 'q5']);
      expect(new Set(ids).size).toBe(4);
      expect(ids.slice(2).every((id) => ['q1', 'q2', 'q3'].includes(id))).toBe(true);
    }
  });
});

describe('要復習・弱点モード', () => {
  // 配列順は時刻順ではない。q1 は誤答→正解、q2 は正解→誤答
  const answers = [
    answer('q1', true, 200),
    answer('q1', false, 100),
    answer('q2', false, 200),
    answer('q2', true, 100),
    answer('q3', true, 100),
  ];
  // q3 は正解済み、q4 は未解答だがマークあり
  const reviewFlags: ReviewFlag[] = [
    { questionId: 'q3', flaggedAt: 1 },
    { questionId: 'q4', flaggedAt: 2 },
  ];

  it('要復習マークまたは最新の解答が誤答の問題を先に選ぶ', () => {
    for (const s of SEEDS) {
      const ids = select({ domainId: 'd1', mode: 'review', count: 3, answers, reviewFlags, rng: seeded(s) });
      expect(sorted(ids)).toEqual(['q2', 'q3', 'q4']);
    }
  });

  it('優先する問題が足りなければ残りで補う', () => {
    for (const s of SEEDS) {
      const ids = select({ domainId: 'd1', mode: 'review', count: 10, answers, reviewFlags, rng: seeded(s) });
      expect(sorted(ids.slice(0, 3))).toEqual(['q2', 'q3', 'q4']);
      expect(sorted(ids.slice(3))).toEqual(['q1', 'q5']);
    }
  });

  it('優先グループの中はシャッフルされる', () => {
    const orders = new Set(
      SEEDS.map((s) =>
        select({ domainId: 'd1', mode: 'review', count: 3, answers, reviewFlags, rng: seeded(s) }).join(),
      ),
    );
    expect(orders.size).toBeGreaterThan(1);
  });
});
