import { describe, expect, it } from 'vitest';
import { calculateAccuracy, isAnswerCorrect, isPassing, toScaledScore } from '../../src/core/scoring';

describe('正誤判定', () => {
  it('単一選択は正解の番号を選んだときだけ正解', () => {
    expect(isAnswerCorrect([2], [2])).toBe(true);
    expect(isAnswerCorrect([2], [0])).toBe(false);
    expect(isAnswerCorrect([0], [0])).toBe(true);
  });

  it('複数選択は順不同の完全一致で正解', () => {
    expect(isAnswerCorrect([0, 2], [2, 0])).toBe(true);
  });

  it.each([
    ['一部だけ選択', [0]],
    ['余分に選択', [0, 2, 3]],
    ['1 つ入れ違い', [0, 3]],
  ])('複数選択で%sした場合は不正解', (_label, selected) => {
    expect(isAnswerCorrect([0, 2], selected)).toBe(false);
  });

  it('未選択は不正解', () => {
    expect(isAnswerCorrect([1], [])).toBe(false);
  });
});

describe('正答率', () => {
  it('0〜1 の値を返し、0 件は null', () => {
    expect(calculateAccuracy(0, 4)).toBe(0);
    expect(calculateAccuracy(3, 4)).toBe(0.75);
    expect(calculateAccuracy(4, 4)).toBe(1);
    expect(calculateAccuracy(0, 0)).toBeNull();
  });
});

describe('目安換算スコア', () => {
  it('正答率 0% は 100 点、100% は 1000 点', () => {
    expect(toScaledScore(0)).toBe(100);
    expect(toScaledScore(1)).toBe(1000);
  });

  it('整数に四捨五入する', () => {
    expect(toScaledScore(1 / 3)).toBe(400);
    expect(toScaledScore(0.6875)).toBe(719); // 718.75
    expect(toScaledScore(0.6872)).toBe(718); // 718.48
  });

  it('正答率が null ならスコアも null', () => {
    expect(toScaledScore(null)).toBeNull();
  });
});

describe('合否判定', () => {
  it('合格ライン 720 点ちょうどは合格、719 点は不合格', () => {
    expect(isPassing(720, 720)).toBe(true);
    expect(isPassing(719, 720)).toBe(false);
    expect(isPassing(721, 720)).toBe(true);
  });

  it('正答率から換算しても 720 点の境界で判定できる', () => {
    expect(isPassing(toScaledScore(31 / 45), 720)).toBe(true); // 720 点
    expect(isPassing(toScaledScore(0.6875), 720)).toBe(false); // 719 点
  });

  it('スコアが null なら合否も null', () => {
    expect(isPassing(null, 720)).toBeNull();
  });
});
