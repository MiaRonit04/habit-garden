import { randomUUID } from "crypto";
import { DEMO_HABITS, generateHistory } from "../demo-data";
import { todayKey } from "../dates";
import type { CheckinRecord, HabitRecord } from "../types";
import type { Repo } from "./repo";

/**
 * In-memory demo store. Seeded once per server process with realistic
 * habits + ~12 weeks of history, so the garden is never empty on first run.
 * Stored on globalThis so it survives dev-server hot reloads.
 */

interface MemoryStore {
  habits: HabitRecord[];
  checkins: CheckinRecord[];
}

function seedStore(): MemoryStore {
  const today = todayKey();
  const habits: HabitRecord[] = [];
  const checkins: CheckinRecord[] = [];

  DEMO_HABITS.forEach((spec, i) => {
    const habit: HabitRecord = {
      id: `demo-${i + 1}`,
      name: spec.name,
      emoji: spec.emoji,
      species: spec.species,
      createdAt: new Date(Date.now() - 90 * 86_400_000).toISOString(),
      sortOrder: i,
    };
    habits.push(habit);
    for (const date of generateHistory(spec, today)) {
      checkins.push({ id: randomUUID(), habitId: habit.id, date });
    }
  });

  return { habits, checkins };
}

function getStore(): MemoryStore {
  const g = globalThis as typeof globalThis & { __habitGardenStore?: MemoryStore };
  if (!g.__habitGardenStore) {
    g.__habitGardenStore = seedStore();
  }
  return g.__habitGardenStore;
}

class MemoryRepo implements Repo {
  async listHabits(): Promise<HabitRecord[]> {
    const { habits } = getStore();
    return [...habits].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getHabit(id: string): Promise<HabitRecord | null> {
    return getStore().habits.find((h) => h.id === id) ?? null;
  }

  async createHabit(data: { name: string; emoji: string; species: string }): Promise<HabitRecord> {
    const store = getStore();
    const habit: HabitRecord = {
      id: randomUUID(),
      name: data.name,
      emoji: data.emoji,
      species: data.species,
      createdAt: new Date().toISOString(),
      sortOrder: store.habits.length,
    };
    store.habits.push(habit);
    return habit;
  }

  async updateHabit(
    id: string,
    data: { name?: string; emoji?: string; species?: string },
  ): Promise<HabitRecord | null> {
    const habit = getStore().habits.find((h) => h.id === id);
    if (!habit) return null;
    if (data.name !== undefined) habit.name = data.name;
    if (data.emoji !== undefined) habit.emoji = data.emoji;
    if (data.species !== undefined) habit.species = data.species;
    return habit;
  }

  async deleteHabit(id: string): Promise<void> {
    const store = getStore();
    store.habits = store.habits.filter((h) => h.id !== id);
    store.checkins = store.checkins.filter((c) => c.habitId !== id);
  }

  async listCheckins(habitId: string): Promise<CheckinRecord[]> {
    return getStore()
      .checkins.filter((c) => c.habitId === habitId)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async checkinMap(): Promise<Map<string, string[]>> {
    const map = new Map<string, string[]>();
    for (const habit of getStore().habits) map.set(habit.id, []);
    for (const c of getStore().checkins) {
      map.get(c.habitId)?.push(c.date);
    }
    for (const dates of map.values()) dates.sort();
    return map;
  }

  async toggleCheckin(habitId: string, date: string): Promise<{ checked: boolean }> {
    const store = getStore();
    const existing = store.checkins.findIndex(
      (c) => c.habitId === habitId && c.date === date,
    );
    if (existing >= 0) {
      store.checkins.splice(existing, 1);
      return { checked: false };
    }
    store.checkins.push({ id: randomUUID(), habitId, date });
    return { checked: true };
  }
}

let repo: MemoryRepo | null = null;

export function getMemoryRepo(): Repo {
  if (!repo) repo = new MemoryRepo();
  return repo;
}
