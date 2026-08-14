import { addDays, diffDays } from "./dates";
import { stageForStreak } from "./species";
import type { HabitRecord, HabitStats, HabitWithStats } from "./types";

/**
 * Compute display stats for a habit from its set of checked days.
 *
 * Streak semantics: a streak is "alive" if yesterday was checked, and it
 * only counts today once today is checked. So an unchecked today does not
 * kill the plant — it just hasn't grown yet.
 */
export function computeStats(checkinDates: string[], today: string): HabitStats {
  const days = new Set(checkinDates);
  const doneToday = days.has(today);

  // Current streak: walk backwards from today (if checked) or yesterday.
  let currentStreak = 0;
  let cursor = doneToday ? today : addDays(today, -1);
  while (days.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  // Best streak: walk sorted unique dates.
  const sorted = [...days].sort();
  let bestStreak = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && diffDays(sorted[i], sorted[i - 1]) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
  }

  // Completion rate over last 30 days.
  let hit30 = 0;
  for (let i = 0; i < 30; i++) {
    if (days.has(addDays(today, -i))) hit30++;
  }
  const rate30 = hit30 / 30;

  // Last 7 days, oldest first.
  const last7: boolean[] = [];
  for (let i = 6; i >= 0; i--) {
    last7.push(days.has(addDays(today, -i)));
  }

  return {
    currentStreak,
    bestStreak,
    doneToday,
    totalCheckins: days.size,
    rate30,
    last7,
    stage: stageForStreak(currentStreak),
  };
}

export function withStats(
  habit: HabitRecord,
  checkinDates: string[],
  today: string,
): HabitWithStats {
  return { ...habit, checkinDates, stats: computeStats(checkinDates, today) };
}

/** Longest streak on record across a set of habits (drives species unlocks). */
export function bestStreakOverall(habits: HabitWithStats[]): number {
  return habits.reduce((max, h) => Math.max(max, h.stats.bestStreak), 0);
}
