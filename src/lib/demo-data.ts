import { addDays, todayKey } from "./dates";

/**
 * Deterministic demo dataset: a handful of habits with ~12 weeks of history,
 * generated relative to "today" so the garden always looks alive on first run.
 * Used by both the in-memory demo store and the Prisma seed script.
 */

export interface DemoHabitSpec {
  name: string;
  emoji: string;
  species: string;
  /** Guaranteed streak of consecutive checked days ending at the anchor. */
  tailStreak: number;
  /** Whether today itself is checked (anchor = today) or not (anchor = yesterday). */
  doneToday: boolean;
  /** Probability a day before the tail is checked. */
  rate: number;
  /** Gap (days) between the random history and the tail, keeps streak exact. */
  gapBeforeTail: number;
}

export const DEMO_HABITS: DemoHabitSpec[] = [
  {
    name: "Meditate 10 minutes",
    emoji: "🧘",
    species: "rose",
    tailStreak: 32,
    doneToday: true,
    rate: 0.72,
    gapBeforeTail: 2,
  },
  {
    name: "Read 20 pages",
    emoji: "📚",
    species: "sunflower",
    tailStreak: 12,
    doneToday: true,
    rate: 0.6,
    gapBeforeTail: 1,
  },
  {
    name: "Drink 2L of water",
    emoji: "💧",
    species: "fern",
    tailStreak: 6,
    doneToday: false,
    rate: 0.78,
    gapBeforeTail: 1,
  },
  {
    name: "Morning run",
    emoji: "🏃",
    species: "tulip",
    tailStreak: 4,
    doneToday: true,
    rate: 0.45,
    gapBeforeTail: 2,
  },
  {
    name: "Write in journal",
    emoji: "✍️",
    species: "daisy",
    tailStreak: 1,
    doneToday: true,
    rate: 0.4,
    gapBeforeTail: 1,
  },
  {
    name: "Practice guitar",
    emoji: "🎸",
    species: "cactus",
    tailStreak: 0,
    doneToday: false,
    rate: 0.5,
    gapBeforeTail: 3,
  },
];

/** Small deterministic PRNG so demo data is stable for a given day. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generate the checked day keys for one demo habit. */
export function generateHistory(
  spec: DemoHabitSpec,
  today: string = todayKey(),
  historyDays = 84,
): string[] {
  const rng = mulberry32(hashString(spec.name));
  const days = new Set<string>();

  // 1. The guaranteed tail streak, ending today or yesterday.
  const anchor = spec.doneToday ? today : addDays(today, -1);
  for (let i = 0; i < spec.tailStreak; i++) {
    days.add(addDays(anchor, -i));
  }
  // Edge case: habit whose streak is broken but was active recently.
  if (spec.tailStreak === 0) {
    days.add(addDays(today, -spec.gapBeforeTail));
  }

  // 2. Random history before the tail (leaving a gap so the streak stays exact).
  const tailStart = spec.tailStreak > 0 ? spec.tailStreak : spec.gapBeforeTail;
  const firstRandomOffset = tailStart + spec.gapBeforeTail;
  for (let i = firstRandomOffset; i < historyDays; i++) {
    if (rng() < spec.rate) {
      days.add(addDays(anchor, -i));
    }
  }

  return [...days].sort();
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
