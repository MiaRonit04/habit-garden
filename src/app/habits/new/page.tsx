import type { Metadata } from "next";
import { createHabitAction } from "@/app/actions";
import HabitForm from "@/components/HabitForm";
import { loadGarden } from "@/lib/garden";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plant a habit",
};

export default async function NewHabitPage() {
  const { bestStreakOverall } = await loadGarden();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Plant a new habit</h1>
        <p className="mt-1 text-sm text-muted">
          Keep it small and daily. Each check-in waters the plant; streaks make it grow.
        </p>
      </div>
      <HabitForm
        action={createHabitAction}
        bestStreak={bestStreakOverall}
        submitLabel="Plant this habit"
        showCheckToday
      />
    </div>
  );
}
