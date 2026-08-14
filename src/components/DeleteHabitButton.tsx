"use client";

import { useState, useTransition } from "react";
import { deleteHabitAction } from "@/app/actions";

export default function DeleteHabitButton({ habitId, habitName }: { habitId: string; habitName: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400"
      >
        Uproot this habit…
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 dark:border-rose-800 dark:bg-rose-950">
      <p className="text-sm text-rose-700 dark:text-rose-300">
        Uproot <strong>{habitName}</strong> and all its history? This cannot be undone.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => deleteHabitAction(habitId))}
          className="cursor-pointer rounded-full bg-rose-600 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
        >
          {pending ? "Uprooting…" : "Yes, uproot"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="cursor-pointer rounded-full border border-line bg-card px-4 py-1.5 text-sm font-medium"
        >
          Keep it
        </button>
      </div>
    </div>
  );
}
