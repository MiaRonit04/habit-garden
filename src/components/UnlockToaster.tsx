"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Unlock {
  id: string;
  name: string;
}

interface Toast extends Unlock {
  key: number;
}

/** Listens for species-unlock events fired by CheckButton and shows toasts. */
export default function UnlockToaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let counter = 0;
    function onUnlock(e: Event) {
      const detail = (e as CustomEvent<Unlock[]>).detail ?? [];
      const next = detail.map((u) => ({ ...u, key: ++counter + Date.now() }));
      setToasts((t) => [...t, ...next]);
      for (const toast of next) {
        setTimeout(() => {
          setToasts((t) => t.filter((x) => x.key !== toast.key));
        }, 6000);
      }
    }
    window.addEventListener("hg:unlock", onUnlock);
    return () => window.removeEventListener("hg:unlock", onUnlock);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.key}
          className="toast-in pointer-events-auto flex items-center gap-3 rounded-2xl border border-accent/40 bg-card px-5 py-3 shadow-xl shadow-accent/10"
        >
          <span className="text-2xl" aria-hidden>
            🌸
          </span>
          <div className="text-sm">
            <p className="font-semibold">New species unlocked: {t.name}!</p>
            <Link
              href="/greenhouse"
              className="text-accent underline-offset-2 hover:underline"
              onClick={() => setToasts((x) => x.filter((y) => y.key !== t.key))}
            >
              See it in the Greenhouse →
            </Link>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setToasts((x) => x.filter((y) => y.key !== t.key))}
            className="ml-2 cursor-pointer text-muted hover:text-foreground"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
