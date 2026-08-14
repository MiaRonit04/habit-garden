import type { CheckinRecord, HabitRecord } from "../types";

/**
 * Storage abstraction. Two implementations:
 *  - PrismaRepo  — real PostgreSQL, used when DATABASE_URL is set.
 *  - MemoryRepo  — in-memory demo store, seeded with example data.
 *
 * The choice happens per-request in `getRepo()`, so `next build` never needs
 * a database and demo mode needs zero services.
 */
export interface Repo {
  listHabits(): Promise<HabitRecord[]>;
  getHabit(id: string): Promise<HabitRecord | null>;
  createHabit(data: { name: string; emoji: string; species: string }): Promise<HabitRecord>;
  updateHabit(
    id: string,
    data: { name?: string; emoji?: string; species?: string },
  ): Promise<HabitRecord | null>;
  deleteHabit(id: string): Promise<void>;
  /** All check-ins for one habit. */
  listCheckins(habitId: string): Promise<CheckinRecord[]>;
  /** habitId -> sorted day keys, for every habit. */
  checkinMap(): Promise<Map<string, string[]>>;
  /** Toggle a day's check-in. Returns the new state. */
  toggleCheckin(habitId: string, date: string): Promise<{ checked: boolean }>;
}

export function isDemoMode(): boolean {
  return !process.env.DATABASE_URL;
}

export async function getRepo(): Promise<Repo> {
  if (isDemoMode()) {
    const { getMemoryRepo } = await import("./memory");
    return getMemoryRepo();
  }
  const { getPrismaRepo } = await import("./prisma-repo");
  return getPrismaRepo();
}
