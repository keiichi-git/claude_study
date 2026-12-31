import { getLatestAnswers } from './progress';
import type { AnswerRecord, Question, ReviewFlag } from './types';

/** drill: 通常ドリル（未解答を優先） / review: 要復習・弱点（マークか直近誤答を優先） */
export type QuizMode = 'drill' | 'review';

export interface SelectQuestionsOptions {
  questions: readonly Question[];
  examId: string;
  /** 省略すると全ドメインから選ぶ */
  domainId?: string;
  mode: QuizMode;
  count: number;
  answers: readonly AnswerRecord[];
  reviewFlags: readonly ReviewFlag[];
  /** 0 以上 1 未満を返す乱数。テストで差し替える */
  rng?: () => number;
}

/** Fisher–Yates シャッフル。元の配列は変更しない */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** 優先する問題から順に選び、指定数に足りない分は残りの問題で補う */
export function selectQuestions({
  questions,
  examId,
  domainId,
  mode,
  count,
  answers,
  reviewFlags,
  rng = Math.random,
}: SelectQuestionsOptions): Question[] {
  const latest = getLatestAnswers(answers);
  const flagged = new Set(reviewFlags.map((flag) => flag.questionId));
  const isPrioritized = (question: Question): boolean =>
    mode === 'drill'
      ? !latest.has(question.id)
      : flagged.has(question.id) || latest.get(question.id)?.isCorrect === false;

  const candidates = questions.filter(
    (question) =>
      question.examId === examId && (domainId === undefined || question.domainId === domainId),
  );
  const prioritized = candidates.filter(isPrioritized);
  const others = candidates.filter((question) => !isPrioritized(question));
  return [...shuffle(prioritized, rng), ...shuffle(others, rng)].slice(0, Math.max(0, count));
}
