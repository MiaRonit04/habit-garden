import type { CheckinRecord, HabitRecord } from "../types";
import { getPrismaClient } from "./prisma";
import type { Repo } from "./repo";

type DbHabit = {
  id: string;
  name: string;
  emoji: string;
  species: string;
  createdAt: Date;
  sortOrder: number;
};

function toHabitRecord(h: DbHabit): HabitRecord {
  return {
    id: h.id,
    name: h.name,
    emoji: h.emoji,
    species: h.species,
    createdAt: h.createdAt.toISOString(),
    sortOrder: h.sortOrder,
  };
}

class PrismaRepo implements Repo {
  private get db() {
    return getPrismaClient();
  }

  async listHabits(): Promise<HabitRecord[]> {
    const habits = await this.db.habit.findMany({ orderBy: { sortOrder: "asc" } });
    return habits.map(toHabitRecord);
  }

  async getHabit(id: string): Promise<HabitRecord | null> {
    const habit = await this.db.habit.findUnique({ where: { id } });
    return habit ? toHabitRecord(habit) : null;
  }

  async createHabit(data: { name: string; emoji: string; species: string }): Promise<HabitRecord> {
    const count = await this.db.habit.count();
    const habit = await this.db.habit.create({
      data: { ...data, sortOrder: count },
    });
    return toHabitRecord(habit);
  }

  async updateHabit(
    id: string,
    data: { name?: string; emoji?: string; species?: string },
  ): Promise<HabitRecord | null> {
    const existing = await this.db.habit.findUnique({ where: { id } });
    if (!existing) return null;
    const habit = await this.db.habit.update({ where: { id }, data });
    return toHabitRecord(habit);
  }

  async deleteHabit(id: string): Promise<void> {
    await this.db.habit.delete({ where: { id } }).catch(() => undefined);
  }

  async listCheckins(habitId: string): Promise<CheckinRecord[]> {
    const rows = await this.db.checkin.findMany({
      where: { habitId },
      orderBy: { date: "asc" },
    });
    return rows.map((r) => ({ id: r.id, habitId: r.habitId, date: r.date }));
  }

  async checkinMap(): Promise<Map<string, string[]>> {
    const [habits, rows] = await Promise.all([
      this.db.habit.findMany({ select: { id: true } }),
      this.db.checkin.findMany({ orderBy: { date: "asc" } }),
    ]);
    const map = new Map<string, string[]>();
    for (const h of habits) map.set(h.id, []);
    for (const r of rows) map.get(r.habitId)?.push(r.date);
    return map;
  }

  async toggleCheckin(habitId: string, date: string): Promise<{ checked: boolean }> {
    const existing = await this.db.checkin.findUnique({
      where: { habitId_date: { habitId, date } },
    });
    if (existing) {
      await this.db.checkin.delete({ where: { id: existing.id } });
      return { checked: false };
    }
    await this.db.checkin.create({ data: { habitId, date } });
    return { checked: true };
  }
}

let repo: PrismaRepo | null = null;

export function getPrismaRepo(): Repo {
  if (!repo) repo = new PrismaRepo();
  return repo;
}
