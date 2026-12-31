import { describe, expect, it } from 'vitest';
import { calculateStreak, isValidDate, nextDate, previousDate } from '../../src/core/dates';

describe('日付の検証', () => {
  it.each(['2026-01-01', '2026-12-31', '2024-02-29', '2000-02-29'])('%s は有効', (date) => {
    expect(isValidDate(date)).toBe(true);
  });

  it.each([
    '2026-02-29',
    '2100-02-29',
    '2026-04-31',
    '2026-13-01',
    '2026-00-10',
    '2026-01-00',
    '2026-1-1',
    '2026/01/01',
    '2026-01-01T00:00:00Z',
    '',
  ])('"%s" は無効', (date) => {
    expect(isValidDate(date)).toBe(false);
  });
});

describe('前日・翌日', () => {
  it.each([
    ['2026-03-14', '2026-03-15'],
    ['2026-01-31', '2026-02-01'],
    ['2026-12-31', '2027-01-01'],
    ['2024-02-28', '2024-02-29'],
    ['2024-02-29', '2024-03-01'],
    ['2026-02-28', '2026-03-01'],
  ])('%s の翌日は %s、その逆は前日', (before, after) => {
    expect(nextDate(before)).toBe(after);
    expect(previousDate(after)).toBe(before);
  });

  it('不正な日付は RangeError', () => {
    expect(() => previousDate('2026-02-30')).toThrow(RangeError);
    expect(() => nextDate('not-a-date')).toThrow(RangeError);
  });

  it('実行環境のタイムゾーンを変えても結果が変わらない', () => {
    const { env } = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process;
    const original = env.TZ;
    try {
      for (const tz of ['UTC', 'Asia/Tokyo', 'America/New_York', 'Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
        env.TZ = tz;
        // 米国の夏時間の切り替え日を含む
        expect(nextDate('2026-03-08')).toBe('2026-03-09');
        expect(previousDate('2026-11-02')).toBe('2026-11-01');
        expect(isValidDate('2026-01-01')).toBe(true);
        expect(calculateStreak(['2026-03-07', '2026-03-08', '2026-03-09'], '2026-03-09')).toEqual({
          current: 3,
          longest: 3,
        });
      }
    } finally {
      if (original === undefined) delete env.TZ;
      else env.TZ = original;
    }
  });
});

describe('連続学習日数', () => {
  const today = '2026-06-10';

  it.each([
    ['学習日がない', [], 0, 0],
    ['今日だけ学習', ['2026-06-10'], 1, 1],
    ['昨日まで継続', ['2026-06-08', '2026-06-09'], 2, 2],
    ['今日まで継続', ['2026-06-08', '2026-06-09', '2026-06-10'], 3, 3],
    ['最後の学習が一昨日（2 日空き）', ['2026-06-07', '2026-06-08'], 0, 2],
    ['過去の連続のほうが長い', ['2026-06-01', '2026-06-02', '2026-06-03', '2026-06-10'], 1, 3],
    ['重複・順不同', ['2026-06-10', '2026-06-08', '2026-06-09', '2026-06-10', '2026-06-08'], 3, 3],
    ['今日より後の日付は無視', ['2026-06-10', '2026-06-11', '2026-06-12'], 1, 1],
    ['不正な日付は無視', ['2026-06-09', '2026-06-31', 'abc', '', '2026-06-10'], 2, 2],
  ])('%s', (_label, dates, current, longest) => {
    expect(calculateStreak(dates, today)).toEqual({ current, longest });
  });

  it.each([
    ['月跨ぎ', ['2026-04-30', '2026-05-01'], '2026-05-01', 2],
    ['年跨ぎ', ['2026-12-31', '2027-01-01'], '2027-01-01', 2],
    ['うるう年', ['2024-02-28', '2024-02-29', '2024-03-01'], '2024-03-01', 3],
    ['平年の 2 月末', ['2026-02-28', '2026-03-01'], '2026-03-01', 2],
  ])('%sでも連続とみなす', (_label, dates, day, expected) => {
    expect(calculateStreak(dates, day)).toEqual({ current: expected, longest: expected });
  });

  it('うるう日が抜けていれば連続が途切れる', () => {
    expect(calculateStreak(['2024-02-28', '2024-03-01'], '2024-03-01')).toEqual({ current: 1, longest: 1 });
  });

  it('入力の配列を変更しない', () => {
    const dates = ['2026-06-10', '2026-06-08'];
    calculateStreak(dates, today);
    expect(dates).toEqual(['2026-06-10', '2026-06-08']);
  });
});
