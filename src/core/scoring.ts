const MIN_SCALED_SCORE = 100;
const MAX_SCALED_SCORE = 1000;

/** 選んだ選択肢が正解と過不足なく一致するか（順不同） */
export function isAnswerCorrect(
  correctIndexes: readonly number[],
  selectedIndexes: readonly number[],
): boolean {
  const correct = new Set(correctIndexes);
  const selected = new Set(selectedIndexes);
  return (
    correct.size > 0 &&
    correct.size === selected.size &&
    [...selected].every((index) => correct.has(index))
  );
}

/** 正答率（0〜1）。解答が 0 件なら null */
export function calculateAccuracy(correctCount: number, answeredCount: number): number | null {
  return answeredCount === 0 ? null : correctCount / answeredCount;
}

/**
 * 正答率を 100〜1000 の目安スコアに換算する。
 * 本番の採点方式は非公開のため、単純な線形換算にしている。
 */
export function toScaledScore(accuracy: number | null): number | null {
  if (accuracy === null) return null;
  return Math.round(MIN_SCALED_SCORE + accuracy * (MAX_SCALED_SCORE - MIN_SCALED_SCORE));
}

export function isPassing(scaledScore: number | null, passingScore: number): boolean | null {
  return scaledScore === null ? null : scaledScore >= passingScore;
}
