import Link from "next/link";
import PlantSvg from "@/components/PlantSvg";
import type { HabitWithStats } from "@/lib/types";

interface GardenBedProps {
  habits: HabitWithStats[];
  /** All habits checked today — the sun celebrates. */
  allDone: boolean;
}

/**
 * The garden itself: sky, sun, and one plant per habit whose size and shape
 * come from the habit's current streak.
 */
export default function GardenBed({ habits, allDone }: GardenBedProps) {
  return (
    <section
      aria-label="Your garden"
      className="relative overflow-hidden rounded-3xl border border-line bg-linear-to-b from-(--sky-from) via-(--sky-to) to-(--grass)"
    >
      {/* sun */}
      <svg viewBox="0 0 100 100" className="absolute right-6 top-5 h-16 w-16 sm:h-20 sm:w-20" aria-hidden>
        {allDone && <circle cx="50" cy="50" r="46" fill="#fde047" opacity="0.5" className="sun-glow" />}
        <circle cx="50" cy="50" r="24" fill="#facc15" />
        <g stroke="#facc15" strokeWidth="5" strokeLinecap="round" opacity={allDone ? 1 : 0.55}>
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={50 + Math.cos(a) * 32}
                y1={50 + Math.sin(a) * 32}
                x2={50 + Math.cos(a) * 42}
                y2={50 + Math.sin(a) * 42}
              />
            );
          })}
        </g>
      </svg>

      {/* clouds */}
      <div className="cloud-drift absolute left-8 top-8 h-6 w-24 rounded-full bg-white/60 blur-[2px] dark:bg-white/10" aria-hidden />
      <div
        className="cloud-drift absolute left-1/3 top-16 h-5 w-16 rounded-full bg-white/50 blur-[2px] dark:bg-white/5"
        style={{ animationDelay: "-7s" }}
        aria-hidden
      />

      {/* plants */}
      <div className="relative z-10 flex min-h-64 flex-wrap items-end justify-center gap-x-2 gap-y-6 px-4 pb-2 pt-20 sm:px-8 sm:pt-24">
        {habits.map((habit, i) => (
          <Link
            key={habit.id}
            href={`/habits/${habit.id}`}
            className="group flex w-28 flex-col items-center transition-transform hover:-translate-y-1 sm:w-32"
            title={`${habit.name} — ${habit.stats.currentStreak}-day streak`}
          >
            <PlantSvg
              species={habit.species}
              stage={habit.stats.stage}
              size={104}
              sway
              swayDelay={`${-i * 1.3}s`}
              className="drop-shadow-sm"
            />
            <span className="mt-1 max-w-full truncate rounded-full border border-line bg-card/90 px-2.5 py-0.5 text-xs font-medium shadow-sm backdrop-blur group-hover:border-accent">
              {habit.emoji} {habit.name}
            </span>
            <span className={`mt-1 text-[11px] font-semibold ${habit.stats.currentStreak > 0 ? "text-amber-700 dark:text-amber-400" : "text-muted"}`}>
              {habit.stats.currentStreak > 0 ? `🔥 ${habit.stats.currentStreak} day${habit.stats.currentStreak === 1 ? "" : "s"}` : "ready to regrow"}
            </span>
          </Link>
        ))}
      </div>

      {/* soil strip */}
      <div className="relative z-0 h-6 w-full bg-(--soil) opacity-80" aria-hidden />
    </section>
  );
}
