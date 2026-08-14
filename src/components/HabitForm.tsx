"use client";

import { useActionState, useState } from "react";
import type { HabitFormState } from "@/app/actions";
import PlantSvg from "@/components/PlantSvg";
import { SPECIES } from "@/lib/species";

const EMOJI_CHOICES = ["🌱", "🧘", "📚", "💧", "🏃", "✍️", "🎸", "🥗", "😴", "🧹", "💻", "🎨", "🦷", "🚶", "☀️", "🙏"];

interface HabitFormProps {
  action: (prev: HabitFormState, formData: FormData) => Promise<HabitFormState>;
  bestStreak: number;
  initial?: { name: string; emoji: string; species: string };
  submitLabel: string;
  showCheckToday?: boolean;
}

export default function HabitForm({ action, bestStreak, initial, submitLabel, showCheckToday = false }: HabitFormProps) {
  const [state, formAction, pending] = useActionState(action, { ok: true });
  const [emoji, setEmoji] = useState(initial?.emoji ?? "🌱");
  const [species, setSpecies] = useState(initial?.species ?? "daisy");

  return (
    <form action={formAction} className="space-y-8">
      {state.error && (
        <p role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="habit-name" className="mb-2 block text-sm font-semibold">
          Habit name
        </label>
        <input
          id="habit-name"
          name="name"
          type="text"
          required
          maxLength={60}
          defaultValue={initial?.name ?? ""}
          placeholder="e.g. Meditate 10 minutes"
          className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold">Icon</p>
        <input type="hidden" name="emoji" value={emoji} />
        <div className="flex flex-wrap gap-2">
          {EMOJI_CHOICES.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmoji(e)}
              aria-pressed={emoji === e}
              className={`h-10 w-10 cursor-pointer rounded-xl border text-lg transition-all ${
                emoji === e ? "scale-110 border-accent bg-accent-soft" : "border-line bg-card hover:border-accent/50"
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-semibold">Plant species</p>
        <p className="mb-3 text-xs text-muted">
          New species unlock as your longest streak grows. Current record: {bestStreak} day{bestStreak === 1 ? "" : "s"}.
        </p>
        <input type="hidden" name="species" value={species} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SPECIES.map((s) => {
            const locked = s.milestone > bestStreak;
            const selected = species === s.id;
            return (
              <button
                key={s.id}
                type="button"
                disabled={locked}
                onClick={() => setSpecies(s.id)}
                aria-pressed={selected}
                title={locked ? `Unlocks at a ${s.milestone}-day streak` : s.name}
                className={`relative flex cursor-pointer flex-col items-center rounded-2xl border p-3 transition-all disabled:cursor-not-allowed ${
                  selected
                    ? "border-accent bg-accent-soft shadow-sm"
                    : locked
                      ? "border-line bg-card-soft"
                      : "border-line bg-card hover:border-accent/60"
                }`}
              >
                <PlantSvg species={s.id} stage={4} size={64} dimmed={locked} sparkle={false} />
                <span className="mt-1 text-sm font-medium">{s.name}</span>
                {locked ? (
                  <span className="text-[11px] text-muted">🔒 {s.milestone}-day streak</span>
                ) : (
                  <span className="text-[11px] text-accent-strong">{s.milestone === 0 ? "starter" : `unlocked at ${s.milestone}`}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {showCheckToday && (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm">
          <input type="checkbox" name="checkToday" defaultChecked className="h-4 w-4 accent-(--accent)" />
          <span>
            I already did this today — <span className="text-muted">start the streak right away</span>
          </span>
        </label>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong disabled:opacity-60 dark:text-emerald-950"
      >
        {pending ? "Planting…" : submitLabel}
      </button>
    </form>
  );
}
