/** A habit as stored in the data layer. */
export interface HabitRecord {
  id: string;
  name: string;
  emoji: string;
  /** Species id from the species catalog (see `species.ts`). */
  species: string;
  /** ISO timestamp of creation. */
  createdAt: string;
  sortOrder: number;
}

/** A single day's check-in for a habit. Dates are local-day keys ("YYYY-MM-DD"). */
export interface CheckinRecord {
  id: string;
  habitId: string;
  date: string;
}

/** Derived, display-ready stats for one habit. */
export interface HabitStats {
  /** Consecutive days ending today (or yesterday, if today is still unchecked). */
  currentStreak: number;
  /** Longest streak on record. */
  bestStreak: number;
  doneToday: boolean;
  totalCheckins: number;
  /** Completion rate over the last 30 days (0..1), clamped to habit age. */
  rate30: number;
  /** The last 7 days (oldest first): checked or not. */
  last7: boolean[];
  /** Growth stage 0..5 derived from the current streak. */
  stage: number;
}

export interface HabitWithStats extends HabitRecord {
  stats: HabitStats;
  /** All check-in day keys for this habit (unsorted). */
  checkinDates: string[];
}

export interface GardenSummary {
  habits: HabitWithStats[];
  today: string;
  doneTodayCount: number;
  totalHabits: number;
  bestStreakOverall: number;
  totalCheckins: number;
}
