import Link from "next/link";
import CheckButton from "@/components/CheckButton";
import GardenBed from "@/components/GardenBed";
import PlantSvg from "@/components/PlantSvg";
import ProgressRing from "@/components/ProgressRing";
import { formatKey } from "@/lib/dates";
import { loadGarden } from "@/lib/garden";
import { daysToNextStage, nextUnlock, SPECIES, STAGE_NAMES, unlockedSpecies } from "@/lib/species";

export const dynamic = "force-dynamic";

export default async function GardenPage() {
  const garden = await loadGarden();
  const { habits, today, doneTodayCount, totalHabits } = garden;

  if (habits.length === 0) {
    return <EmptyGarden />;
  }

  const allDone = doneTodayCount === totalHabits;
  const unlockedCount = unlockedSpecies(garden.bestStreakOverall).length;
  const upcoming = nextUnlock(garden.bestStreakOverall);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your garden</h1>
          <p className="mt-1 text-sm text-muted">
            {formatKey(today, { weekday: "long", month: "long", day: "numeric" })} ·{" "}
            {allDone
              ? "everything's watered — the garden is thriving ☀️"
              : `${totalHabits - doneTodayCount} habit${totalHabits - doneTodayCount === 1 ? "" : "s"} still waiting for water`}
          </p>
        </div>
        <Link href="/greenhouse" className="text-sm font-medium text-accent hover:underline">
          {unlockedCount}/{SPECIES.length} species unlocked →
        </Link>
      </div>

      <GardenBed habits={habits} allDone={allDone} />

      {/* stats strip */}
      <section aria-label="Stats" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4">
          <ProgressRing value={totalHabits ? doneTodayCount / totalHabits : 0} label="Today's progress" />
          <div>
            <p className="text-lg font-bold leading-tight">
              {doneTodayCount}/{totalHabits}
            </p>
            <p className="text-xs text-muted">done today</p>
          </div>
        </div>
        <StatTile value={`${garden.bestStreakOverall}`} label="best streak (days)" icon="🏆" />
        <StatTile value={`${garden.totalCheckins}`} label="total check-ins" icon="✅" />
        <StatTile value={`${unlockedCount}/${SPECIES.length}`} label="species unlocked" icon="🌷" />
      </section>

      {upcoming && (
        <section className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4">
          <PlantSvg species={upcoming.id} stage={4} size={56} dimmed sparkle={false} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              Next unlock: {upcoming.name} at a {upcoming.milestone}-day streak
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${Math.min(100, Math.round((garden.bestStreakOverall / upcoming.milestone) * 100))}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-muted">
              {upcoming.milestone - garden.bestStreakOverall} day{upcoming.milestone - garden.bestStreakOverall === 1 ? "" : "s"} to go — longest streak counts across all habits
            </p>
          </div>
        </section>
      )}

      {/* today's checklist */}
      <section aria-label="Today's habits">
        <h2 className="mb-3 text-lg font-bold tracking-tight">Today&apos;s habits</h2>
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
          {habits.map((habit) => {
            const next = daysToNextStage(habit.stats.currentStreak);
            return (
              <li key={habit.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
                <CheckButton habitId={habit.id} date={today} checked={habit.stats.doneToday} size="lg" />
                <div className="min-w-0 flex-1">
                  <Link href={`/habits/${habit.id}`} className="block truncate font-semibold hover:text-accent">
                    {habit.emoji} {habit.name}
                  </Link>
                  <p className="truncate text-xs text-muted">
                    {STAGE_NAMES[habit.stats.stage]}
                    {next
                      ? ` · ${next.days} day${next.days === 1 ? "" : "s"} until it ${next.stage >= 4 ? "blooms" : "grows"}`
                      : " · fully flourished"}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className={`text-sm font-bold ${habit.stats.currentStreak > 0 ? "text-amber-700 dark:text-amber-400" : "text-muted"}`}>
                    🔥 {habit.stats.currentStreak}
                  </p>
                  <p className="text-[11px] text-muted">day streak</p>
                </div>
                <PlantSvg species={habit.species} stage={habit.stats.stage} size={44} className="hidden shrink-0 sm:block" />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function StatTile({ value, label, icon }: { value: string; label: string; icon: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4">
      <span className="text-2xl" aria-hidden>
        {icon}
      </span>
      <div>
        <p className="text-lg font-bold leading-tight">{value}</p>
        <p className="text-xs text-muted">{label}</p>
      </div>
    </div>
  );
}

function EmptyGarden() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-card-soft px-6 py-20 text-center">
      <PlantSvg species="daisy" stage={0} size={110} />
      <h1 className="mt-4 text-2xl font-bold tracking-tight">Your garden is an empty plot</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Plant your first habit and it will sprout here. Check it off daily to build a streak — the longer the streak, the taller it grows.
      </p>
      <Link
        href="/habits/new"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong dark:text-emerald-950"
      >
        🌱 Plant your first habit
      </Link>
    </div>
  );
}
