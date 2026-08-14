/**
 * The plant species catalog. New species unlock when your longest streak
 * on record (across all habits) reaches the milestone.
 */

export interface PlantSpecies {
  id: string;
  name: string;
  /** Streak length (days) required to unlock. */
  milestone: number;
  /** Short flavor line shown in the Greenhouse. */
  blurb: string;
  /** Primary bloom / foliage accent colors, light + dark friendly. */
  bloom: string;
  bloomDark: string;
  accent: string;
}

export const SPECIES: PlantSpecies[] = [
  {
    id: "daisy",
    name: "Daisy",
    milestone: 0,
    blurb: "Where every garden begins. Cheerful, forgiving, always in season.",
    bloom: "#fafaf9",
    bloomDark: "#e7e5e4",
    accent: "#facc15",
  },
  {
    id: "tulip",
    name: "Tulip",
    milestone: 3,
    blurb: "Three days in a row — momentum has officially sprouted.",
    bloom: "#fb7185",
    bloomDark: "#f43f5e",
    accent: "#fda4af",
  },
  {
    id: "sunflower",
    name: "Sunflower",
    milestone: 7,
    blurb: "A full week of showing up. This one turns to face your effort.",
    bloom: "#fbbf24",
    bloomDark: "#f59e0b",
    accent: "#92400e",
  },
  {
    id: "fern",
    name: "Fern",
    milestone: 12,
    blurb: "Quiet, ancient, unstoppable. Twelve days of steady growth.",
    bloom: "#4ade80",
    bloomDark: "#22c55e",
    accent: "#166534",
  },
  {
    id: "lavender",
    name: "Lavender",
    milestone: 18,
    blurb: "Eighteen days of calm consistency. Smells like discipline.",
    bloom: "#a78bfa",
    bloomDark: "#8b5cf6",
    accent: "#6d28d9",
  },
  {
    id: "cactus",
    name: "Cactus",
    milestone: 25,
    blurb: "Twenty-five days. Thrives even when motivation runs dry.",
    bloom: "#34d399",
    bloomDark: "#10b981",
    accent: "#fb7185",
  },
  {
    id: "rose",
    name: "Rose",
    milestone: 30,
    blurb: "A whole month. The classic reward for classic dedication.",
    bloom: "#e11d48",
    bloomDark: "#f43f5e",
    accent: "#fda4af",
  },
  {
    id: "bonsai",
    name: "Bonsai",
    milestone: 50,
    blurb: "Fifty days of patient shaping. The gardener becomes the garden.",
    bloom: "#f472b6",
    bloomDark: "#ec4899",
    accent: "#7c2d12",
  },
];

export const SPECIES_BY_ID: Record<string, PlantSpecies> = Object.fromEntries(
  SPECIES.map((s) => [s.id, s]),
);

export const DEFAULT_SPECIES = "daisy";

export function getSpecies(id: string): PlantSpecies {
  return SPECIES_BY_ID[id] ?? SPECIES_BY_ID[DEFAULT_SPECIES];
}

/** Species available at a given best-streak-on-record. */
export function unlockedSpecies(bestStreak: number): PlantSpecies[] {
  return SPECIES.filter((s) => s.milestone <= bestStreak);
}

export function isUnlocked(speciesId: string, bestStreak: number): boolean {
  return getSpecies(speciesId).milestone <= bestStreak;
}

/** The next species still locked at this best streak, if any. */
export function nextUnlock(bestStreak: number): PlantSpecies | null {
  return SPECIES.find((s) => s.milestone > bestStreak) ?? null;
}

/** Species whose milestone falls in (before, after] — i.e. newly unlocked. */
export function newlyUnlocked(before: number, after: number): PlantSpecies[] {
  return SPECIES.filter((s) => s.milestone > before && s.milestone <= after);
}

/** Growth stage names, index = stage. */
export const STAGE_NAMES = [
  "Seedling",
  "Sprout",
  "Growing",
  "Budding",
  "Blooming",
  "Flourishing",
] as const;

/** Streak thresholds for reaching each stage (stage i requires >= STAGE_THRESHOLDS[i]). */
export const STAGE_THRESHOLDS = [0, 1, 3, 7, 14, 30] as const;

export function stageForStreak(streak: number): number {
  let stage = 0;
  for (let i = 0; i < STAGE_THRESHOLDS.length; i++) {
    if (streak >= STAGE_THRESHOLDS[i]) stage = i;
  }
  return stage;
}

/** Days remaining until the next growth stage, or null if maxed out. */
export function daysToNextStage(streak: number): { days: number; stage: number } | null {
  for (let i = 0; i < STAGE_THRESHOLDS.length; i++) {
    if (streak < STAGE_THRESHOLDS[i]) {
      return { days: STAGE_THRESHOLDS[i] - streak, stage: i };
    }
  }
  return null;
}
