import type { Metadata } from "next";
import Link from "next/link";
import HabitCard from "@/components/HabitCard";
import { loadGarden } from "@/lib/garden";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Habits",
};

export default async function HabitsPage() {
  const { habits, today } = await loadGarden();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Habits</h1>
          <p className="mt-1 text-sm text-muted">
            {habits.length === 0
              ? "Nothing planted yet."
              : `${habits.length} habit${habits.length === 1 ? "" : "s"} growing in your garden.`}
          </p>
        </div>
        <Link
          href="/habits/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong dark:text-emerald-950"
        >
          + New habit
        </Link>
      </div>

      {habits.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-card-soft px-6 py-16 text-center">
          <p className="text-4xl" aria-hidden>
            🌱
          </p>
          <p className="mt-3 font-semibold">No habits yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            Every habit you plant becomes a plant in your garden. Start small — one tiny daily habit is plenty.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {habits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} today={today} />
          ))}
        </div>
      )}
    </div>
  );
}
