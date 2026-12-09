/** Days-to-Christmas maths on local calendar dates (no time-of-day, so daylight saving can't shift it). */

export interface CountdownTexts {
  /** Shown before Christmas; `{n}` becomes the number of days. */
  days: string;
  /** Shown on 24–26 December. */
  greeting: string;
}

export const DEFAULT_COUNTDOWN_TEXTS: CountdownTexts = {
  days: "🎄 {n} days to Christmas",
  greeting: "Merry Christmas!",
};

const DAY_MS = 86_400_000;

function utcDay(year: number, month: number, day: number): number {
  return Date.UTC(year, month, day) / DAY_MS;
}

/** Whole days from the local date of `date` to the next 25 December (0 on Christmas Day). */
export function daysUntilChristmas(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  const afterChristmas = m === 11 && d > 25;
  return utcDay(afterChristmas ? y + 1 : y, 11, 25) - utcDay(y, m, d);
}

export function countdownText(
  date: Date,
  texts: Partial<CountdownTexts> = {},
): { mode: "countdown" | "greeting"; text: string } {
  const t = { ...DEFAULT_COUNTDOWN_TEXTS, ...texts };
  const isGreeting = date.getMonth() === 11 && date.getDate() >= 24 && date.getDate() <= 26;
  if (isGreeting) return { mode: "greeting", text: t.greeting };
  return { mode: "countdown", text: t.days.replace("{n}", String(daysUntilChristmas(date))) };
}

/** Milliseconds until the next local midnight. */
export function msUntilMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}
