import type { Metadata } from "next";
import PlantSvg from "@/components/PlantSvg";
import { loadGarden } from "@/lib/garden";
import { nextUnlock, SPECIES } from "@/lib/species";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Greenhouse",
};

export default async function GreenhousePage() {
  const { bestStreakOverall } = await loadGarden();
  const upcoming = nextUnlock(bestStreakOverall);
  const unlockedCount = SPECIES.filter((s) => s.milestone <= bestStreakOverall).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Greenhouse</h1>
        <p className="mt-1 text-sm text-muted">
          {unlockedCount} of {SPECIES.length} species unlocked. Your longest streak on record is{" "}
          <strong className="text-foreground">{bestStreakOverall} days</strong> — longer streaks unlock rarer plants.
        </p>
      </div>

      {upcoming && (
        <div className="rounded-2xl border border-line bg-card p-4">
          <div className="flex items-center justify-between text-sm">
            <p className="font-semibold">
              Next: {upcoming.name} at {upcoming.milestone} days
            </p>
            <p className="text-muted">
              {bestStreakOverall}/{upcoming.milestone}
            </p>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.min(100, Math.round((bestStreakOverall / upcoming.milestone) * 100))}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SPECIES.map((s) => {
          const unlocked = s.milestone <= bestStreakOverall;
          return (
            <article
              key={s.id}
              className={`relative flex flex-col items-center rounded-3xl border p-5 text-center ${
                unlocked ? "border-line bg-card shadow-sm" : "border-dashed border-line bg-card-soft"
              }`}
            >
              {!unlocked && (
                <span className="absolute right-3 top-3 rounded-full border border-line bg-card px-2 py-0.5 text-[11px] font-medium text-muted">
                  🔒 locked
                </span>
              )}
              {unlocked && s.milestone > 0 && (
                <span className="absolute right-3 top-3 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
                  unlocked
                </span>
              )}
              <div className={`rounded-2xl p-1 ${unlocked ? "bg-linear-to-b from-(--sky-to) to-(--grass)" : ""}`}>
                <PlantSvg species={s.id} stage={unlocked ? 5 : 4} size={110} dimmed={!unlocked} sparkle={unlocked} />
              </div>
              <h2 className="mt-2 text-lg font-bold">{s.name}</h2>
              <p className="text-xs font-medium text-muted">
                {s.milestone === 0 ? "starter species" : `requires a ${s.milestone}-day streak`}
              </p>
              <p className="mt-2 text-sm text-muted">{s.blurb}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
