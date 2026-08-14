/**
 * All check-in dates are handled as local-day keys ("YYYY-MM-DD").
 * This keeps streak math independent of timezones and DST.
 */

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

/** Parse a day key into a local Date at noon (immune to DST edges). */
export function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function addDays(key: string, delta: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + delta);
  return dateKey(d);
}

/** Difference in whole days between two day keys (a - b). */
export function diffDays(a: string, b: string): number {
  const ms = parseKey(a).getTime() - parseKey(b).getTime();
  return Math.round(ms / 86_400_000);
}

/** ISO weekday index, Monday = 0 .. Sunday = 6. */
export function weekdayIndex(key: string): number {
  return (parseKey(key).getDay() + 6) % 7;
}

export function formatKey(
  key: string,
  opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
): string {
  return parseKey(key).toLocaleDateString("en-US", opts);
}

export function isValidDayKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  return dateKey(parseKey(key)) === key;
}
