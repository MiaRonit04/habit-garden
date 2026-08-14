"use client";

import { useState, useTransition } from "react";
import { toggleCheckinAction } from "@/app/actions";

const PARTICLE_COLORS = ["#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#4ade80", "#f472b6", "#38bdf8", "#facc15"];

interface CheckButtonProps {
  habitId: string;
  date: string;
  checked: boolean;
  size?: "md" | "lg";
  disabled?: boolean;
}

/**
 * The satisfying part. Optimistically toggles a check-in, pops, and throws
 * a little confetti burst; species unlocks surface as a toast via a
 * window event picked up by <UnlockToaster>.
 */
export default function CheckButton({ habitId, date, checked, size = "md", disabled }: CheckButtonProps) {
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [isPending, startTransition] = useTransition();

  const isChecked = optimistic ?? checked;
  const dim = size === "lg" ? "h-14 w-14" : "h-10 w-10";
  const icon = size === "lg" ? "h-7 w-7" : "h-5 w-5";

  function handleClick() {
    if (disabled || isPending) return;
    const next = !isChecked;
    setOptimistic(next);
    if (next) setBurstKey((k) => k + 1);

    startTransition(async () => {
      try {
        const result = await toggleCheckinAction(habitId, date);
        if (result.unlocked.length > 0) {
          window.dispatchEvent(new CustomEvent("hg:unlock", { detail: result.unlocked }));
        }
      } catch {
        setOptimistic(null); // revert on failure
      }
    });
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        aria-pressed={isChecked}
        aria-label={isChecked ? "Undo today's check-in" : "Check off for today"}
        className={`${dim} ${isChecked ? "check-pop border-accent bg-accent text-white shadow-lg shadow-accent/30" : "border-line bg-card text-muted hover:border-accent hover:text-accent"} relative z-10 inline-flex cursor-pointer items-center justify-center rounded-full border-2 transition-all duration-200 active:scale-90 disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {isChecked ? (
          <svg viewBox="0 0 24 24" fill="none" className={icon} stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" className={icon} stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        )}
      </button>
      {burstKey > 0 && (
        <span key={burstKey} aria-hidden className="pointer-events-none absolute inset-0 z-0">
          {PARTICLE_COLORS.map((color, i) => (
            <span
              key={i}
              className="burst-particle"
              style={
                {
                  background: color,
                  "--angle": `${i * 45 + 10}deg`,
                  animationDelay: `${(i % 3) * 40}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}
    </span>
  );
}
