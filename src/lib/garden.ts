import { todayKey } from "./dates";
import { getRepo } from "./db/repo";
import { bestStreakOverall, withStats } from "./streaks";
import type { GardenSummary, HabitWithStats } from "./types";

/** Load every habit with derived stats — the single query behind most pages. */
export async function loadGarden(): Promise<GardenSummary> {
  const repo = await getRepo();
  const today = todayKey();
  const [habits, checkins] = await Promise.all([repo.listHabits(), repo.checkinMap()]);

  const withAll: HabitWithStats[] = habits.map((h) =>
    withStats(h, checkins.get(h.id) ?? [], today),
  );

  return {
    habits: withAll,
    today,
    doneTodayCount: withAll.filter((h) => h.stats.doneToday).length,
    totalHabits: withAll.length,
    bestStreakOverall: bestStreakOverall(withAll),
    totalCheckins: withAll.reduce((sum, h) => sum + h.stats.totalCheckins, 0),
  };
}

export async function loadHabit(id: string): Promise<{
  habit: HabitWithStats | null;
  bestStreakOverall: number;
  today: string;
}> {
  const garden = await loadGarden();
  return {
    habit: garden.habits.find((h) => h.id === id) ?? null,
    bestStreakOverall: garden.bestStreakOverall,
    today: garden.today,
  };
}
