import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateHabitAction } from "@/app/actions";
import CalendarHeatmap from "@/components/CalendarHeatmap";
import CheckButton from "@/components/CheckButton";
import DeleteHabitButton from "@/components/DeleteHabitButton";
import HabitForm from "@/components/HabitForm";
import PlantSvg from "@/components/PlantSvg";
import { loadHabit } from "@/lib/garden";
import { daysToNextStage, getSpecies, STAGE_NAMES, STAGE_THRESHOLDS } from "@/lib/species";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { habit } = await loadHabit(id);
  return { title: habit ? habit.name : "Habit" };
}

export default async function HabitDetailPage({ params }: Props) {
  const { id } = await params;
  const { habit, bestStreakOverall, today } = await loadHabit(id);
  if (!habit) notFound();

  const species = getSpecies(habit.species);
  const { stats } = habit;
  const next = daysToNextStage(stats.currentStreak);
  const boundUpdate = updateHabitAction.bind(null, habit.id);

  return (
    <div className="space-y-10">
      <div>
        <Link href="/habits" className="text-sm text-muted hover:text-accent">
          ← All habits
        </Link>

        {/* hero */}
        <div className="mt-3 flex flex-col gap-6 rounded-3xl border border-line bg-card p-6 sm:flex-row sm:items-center">
          <div className="mx-auto shrink-0 rounded-2xl bg-linear-to-b from-(--sky-to) to-(--grass) p-2 sm:mx-0">
            <PlantSvg species={habit.species} stage={stats.stage} size={150} sway />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {habit.emoji} {habit.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {species.name} · {STAGE_NAMES[stats.stage]}
              {next
                ? ` — ${next.days} more day${next.days === 1 ? "" : "s"} to reach ${STAGE_NAMES[next.stage]}`
                : " — fully flourished, keep it alive!"}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="current streak" value={`🔥 ${stats.currentStreak}`} />
              <Stat label="best streak" value={`${stats.bestStreak}`} />
              <Stat label="total check-ins" value={`${stats.totalCheckins}`} />
              <Stat label="last 30 days" value={`${Math.round(stats.rate30 * 100)}%`} />
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 self-center">
            <CheckButton habitId={habit.id} date={today} checked={stats.doneToday} size="lg" />
            <span className="text-xs text-muted">{stats.doneToday ? "done today" : "water me!"}</span>
          </div>
        </div>
      </div>

      {/* growth journey */}
      <section>
        <h2 className="mb-3 text-lg font-bold tracking-tight">Growth journey</h2>
        <div className="overflow-x-auto">
          <div className="flex min-w-fit items-end gap-2 rounded-2xl border border-line bg-card p-4">
            {STAGE_NAMES.map((name, stage) => (
              <div
                key={name}
                className={`flex w-24 shrink-0 flex-col items-center rounded-xl p-2 ${
                  stage === stats.stage ? "bg-accent-soft ring-1 ring-accent" : ""
                } ${stage > stats.stage ? "opacity-40" : ""}`}
              >
                <PlantSvg species={habit.species} stage={stage} size={72} sparkle={false} />
                <span className="mt-1 text-xs font-medium">{name}</span>
                <span className="text-[10px] text-muted">
                  {STAGE_THRESHOLDS[stage] === 0 ? "day 0" : `day ${STAGE_THRESHOLDS[stage]}+`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* history */}
      <section>
        <h2 className="mb-3 text-lg font-bold tracking-tight">History</h2>
        <div className="rounded-2xl border border-line bg-card p-4">
          <CalendarHeatmap dates={habit.checkinDates} today={today} />
        </div>
      </section>

      {/* edit */}
      <section>
        <h2 className="mb-3 text-lg font-bold tracking-tight">Edit habit</h2>
        <div className="rounded-2xl border border-line bg-card p-5">
          <HabitForm
            action={boundUpdate}
            bestStreak={bestStreakOverall}
            initial={{ name: habit.name, emoji: habit.emoji, species: habit.species }}
            submitLabel="Save changes"
          />
        </div>
      </section>

      <section className="border-t border-line pt-6">
        <DeleteHabitButton habitId={habit.id} habitName={habit.name} />
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-card-soft px-3 py-2">
      <p className="text-base font-bold leading-tight">{value}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}
