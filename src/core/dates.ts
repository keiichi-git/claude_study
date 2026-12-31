const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface Streak {
  /** 現在の連続学習日数。今日か昨日まで続いていれば継続中とみなす */
  current: number;
  /** これまでの最長連続日数 */
  longest: number;
}

/** 実在する YYYY-MM-DD 形式の日付か */
export function isValidDate(date: string): boolean {
  if (!DATE_PATTERN.test(date)) return false;
  const time = Date.parse(`${date}T00:00:00Z`);
  // 2 月 30 日などが翌月に繰り上がって通るのを防ぐ
  return !Number.isNaN(time) && formatUtcDate(time) === date;
}

export function previousDate(date: string): string {
  return shiftDate(date, -1);
}

export function nextDate(date: string): string {
  return shiftDate(date, 1);
}

/** 学習日の一覧（重複・順不同可）から連続学習日数を求める。未来や不正な日付は無視する */
export function calculateStreak(studyDates: readonly string[], today: string): Streak {
  const yesterday = previousDate(today);
  // YYYY-MM-DD は文字列の大小がそのまま日付の前後になる
  const dates = [...new Set(studyDates)].filter((d) => isValidDate(d) && d <= today).sort();

  let run = 0;
  let longest = 0;
  let last: string | undefined;
  for (const date of dates) {
    run = last !== undefined && nextDate(last) === date ? run + 1 : 1;
    longest = Math.max(longest, run);
    last = date;
  }
  return { current: last === today || last === yesterday ? run : 0, longest };
}

function shiftDate(date: string, days: number): string {
  if (!isValidDate(date)) throw new RangeError(`不正な日付です: ${date}`);
  return formatUtcDate(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS);
}

function formatUtcDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}
