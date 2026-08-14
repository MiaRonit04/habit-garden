import Link from "next/link";
import CheckButton from "@/components/CheckButton";
import Last7Dots from "@/components/Last7Dots";
import PlantSvg from "@/components/PlantSvg";
import { getSpecies, STAGE_NAMES } from "@/lib/species";
import type { HabitWithStats } from "@/lib/types";

interface HabitCardProps {
  habit: HabitWithStats;
  today: string;
}

export default function HabitCard({ habit, today }: HabitCardProps) {
  const { stats } = habit;
  const species = getSpecies(habit.species);

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <Link href={`/habits/${habit.id}`} className="shrink-0 rounded-xl bg-card-soft p-1">
          <PlantSvg species={habit.species} stage={stats.stage} size={56} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/habits/${habit.id}`} className="block truncate font-semibold hover:text-accent">
            {habit.emoji} {habit.name}
          </Link>
          <p className="mt-0.5 text-xs text-muted">
            {species.name} · {STAGE_NAMES[stats.stage]}
          </p>
          <p className="mt-1 text-sm">
            <span className="font-semibold text-amber-700 dark:text-amber-400">🔥 {stats.currentStreak}</span>{" "}
            <span className="text-muted">current</span>
            <span className="mx-1.5 text-line">|</span>
            <span className="font-semibold">{stats.bestStreak}</span> <span className="text-muted">best</span>
          </p>
        </div>
        <CheckButton habitId={habit.id} date={today} checked={stats.doneToday} />
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-3">
        <Last7Dots days={stats.last7} />
        <div className="text-right">
          <p className="text-xs text-muted">last 30 days</p>
          <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round(stats.rate30 * 100)}%` }} />
          </div>
        </div>
      </div>
    </article>
  );
}
