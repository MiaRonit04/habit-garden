import Link from "next/link";
import { isDemoMode } from "@/lib/db/repo";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <ellipse cx="16" cy="27" rx="10" ry="3" fill="#8a6647" opacity="0.7" />
      <path d="M16 27 C 15 20 15 14 16 9" stroke="#3d9e60" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M16 14 Q 8 12 6 5 Q 14 5 16 12 Z" fill="#4ab06c" />
      <path d="M16 14 Q 24 12 26 5 Q 18 5 16 12 Z" fill="#2f8a50" />
      <circle cx="16" cy="8" r="2.6" fill="#facc15" />
    </svg>
  );
}

export default function Header() {
  const demo = isDemoMode();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 sm:h-16 sm:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <Logo />
          <span className="hidden sm:inline">Habit Garden</span>
        </Link>

        <NavLinks />

        <div className="ml-auto flex items-center gap-2">
          {demo && (
            <span
              className="hidden rounded-full border border-amber-400/50 bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 sm:inline-block dark:bg-amber-950 dark:text-amber-300"
              title="Running on the built-in in-memory demo store. Set DATABASE_URL to use PostgreSQL."
            >
              Demo data
            </span>
          )}
          <ThemeToggle />
          <Link
            href="/habits/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-strong sm:px-4 dark:text-emerald-950"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden sm:inline">New habit</span>
          </Link>
        </div>
      </div>
      {demo && (
        <div className="border-t border-amber-400/30 bg-amber-50 px-4 py-1 text-center text-xs text-amber-800 sm:hidden dark:bg-amber-950/60 dark:text-amber-300">
          Demo data — set DATABASE_URL for a real database
        </div>
      )}
    </header>
  );
}
