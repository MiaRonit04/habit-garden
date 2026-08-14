"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isValidDayKey, todayKey } from "@/lib/dates";
import { getRepo } from "@/lib/db/repo";
import { loadGarden } from "@/lib/garden";
import { getSpecies, isUnlocked, newlyUnlocked, type PlantSpecies } from "@/lib/species";

export interface ToggleResult {
  checked: boolean;
  /** Species newly unlocked by this check-in, if any. */
  unlocked: { id: string; name: string }[];
}

export async function toggleCheckinAction(
  habitId: string,
  date: string,
): Promise<ToggleResult> {
  if (!isValidDayKey(date)) throw new Error("Invalid date");
  const repo = await getRepo();
  const habit = await repo.getHabit(habitId);
  if (!habit) throw new Error("Habit not found");

  const before = (await loadGarden()).bestStreakOverall;
  const { checked } = await repo.toggleCheckin(habitId, date);
  const after = (await loadGarden()).bestStreakOverall;

  revalidatePath("/", "layout");

  const unlocked: PlantSpecies[] = checked ? newlyUnlocked(before, after) : [];
  return { checked, unlocked: unlocked.map((s) => ({ id: s.id, name: s.name })) };
}

export interface HabitFormState {
  ok: boolean;
  error?: string;
}

const EMOJI_MAX_LENGTH = 8; // emoji can be multi-codepoint

function parseHabitForm(formData: FormData): {
  data?: { name: string; emoji: string; species: string };
  error?: string;
} {
  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "🌱").trim();
  const species = String(formData.get("species") ?? "daisy");

  if (!name) return { error: "Give your habit a name." };
  if (name.length > 60) return { error: "Keep the name under 60 characters." };
  if (!emoji || emoji.length > EMOJI_MAX_LENGTH) return { error: "Pick a valid emoji." };
  if (!getSpecies(species) || getSpecies(species).id !== species) {
    return { error: "Pick a valid plant species." };
  }
  return { data: { name, emoji, species } };
}

async function assertSpeciesUnlocked(species: string): Promise<string | null> {
  const { bestStreakOverall } = await loadGarden();
  if (!isUnlocked(species, bestStreakOverall)) {
    const s = getSpecies(species);
    return `${s.name} unlocks at a ${s.milestone}-day streak. Keep growing!`;
  }
  return null;
}

export async function createHabitAction(
  _prev: HabitFormState,
  formData: FormData,
): Promise<HabitFormState> {
  const { data, error } = parseHabitForm(formData);
  if (!data) return { ok: false, error };

  const lockError = await assertSpeciesUnlocked(data.species);
  if (lockError) return { ok: false, error: lockError };

  const repo = await getRepo();
  const habit = await repo.createHabit(data);

  // Optionally check off today right away for instant gratification.
  if (formData.get("checkToday") === "on") {
    await repo.toggleCheckin(habit.id, todayKey());
  }

  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateHabitAction(
  id: string,
  _prev: HabitFormState,
  formData: FormData,
): Promise<HabitFormState> {
  const { data, error } = parseHabitForm(formData);
  if (!data) return { ok: false, error };

  const lockError = await assertSpeciesUnlocked(data.species);
  if (lockError) return { ok: false, error: lockError };

  const repo = await getRepo();
  const updated = await repo.updateHabit(id, data);
  if (!updated) return { ok: false, error: "Habit not found." };

  revalidatePath("/", "layout");
  redirect(`/habits/${id}`);
}

export async function deleteHabitAction(id: string): Promise<void> {
  const repo = await getRepo();
  await repo.deleteHabit(id);
  revalidatePath("/", "layout");
  redirect("/habits");
}
