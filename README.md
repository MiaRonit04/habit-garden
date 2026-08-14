# 🌱 Habit Garden

A habit tracker that grows a garden. Every habit you check off waters a plant; streaks make it grow through six visible stages, and streak milestones unlock new plant species. Miss a day and nothing dies — your plant just waits for water.

![Stack](https://img.shields.io/badge/Next.js%2016-App%20Router-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue) ![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8) ![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2d3748)

## Features

- **The garden** — one procedurally-drawn inline-SVG plant per habit. Growth stage (Seedling → Sprout → Growing → Budding → Blooming → Flourishing) is derived directly from the habit's current streak (0 / 1 / 3 / 7 / 14 / 30 days). Plants sway, flourishing plants sparkle, and the sun glows when everything is done for the day.
- **Satisfying check-offs** — optimistic toggle with a pop animation and confetti burst; the plant re-grows into its new stage.
- **Streaks** — current and best streaks per habit, with forgiving semantics: an unchecked *today* doesn't break a streak until the day is over.
- **Species unlocks** — 8 species (Daisy, Tulip, Sunflower, Fern, Lavender, Cactus, Rose, Bonsai) unlock at streak milestones (0/3/7/12/18/25/30/50 days, based on your longest streak on record across all habits). Unlocks pop a toast and live in the **Greenhouse** gallery.
- **Habit management** — create, edit, and delete habits; pick an icon and a plant species (locked species show their milestone); optional "I already did this today" on creation.
- **History** — GitHub-style 16-week calendar heatmap per habit, last-7-days strip, 30-day completion rate, growth-journey preview of all six stages.
- **Daily goal** — today's progress ring, per-day checklist, "days until it grows" hints, next-unlock progress bar.
- **App shell** — sticky header with nav, dark mode (system default + manual toggle, no flash), loading skeletons, empty states, custom 404s, fully responsive.
- **Demo mode** — with no `DATABASE_URL` set, the app runs on an in-memory store seeded with 6 realistic habits and ~12 weeks of history (a "Demo data" badge shows in the header).

## Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Server Components, Server Actions) |
| Language   | TypeScript (strict)                                |
| Styling    | Tailwind CSS v4 (CSS-first config, class-based dark mode) |
| Database   | PostgreSQL via Prisma ORM                          |
| Demo store | In-memory repository with deterministic seed data  |

## Quick start — demo mode (zero keys, zero services)

```bash
npm install
npm run dev
```

Open http://localhost:3000. That's it — no database, no env vars. The app detects the missing `DATABASE_URL` and serves a seeded in-memory garden (data resets when the server restarts).

Production build works the same way:

```bash
npm run build
npm start
```

## Full setup — real PostgreSQL

1. Copy the env file and uncomment `DATABASE_URL`:

   ```bash
   cp .env.example .env
   # edit .env and uncomment the DATABASE_URL line
   ```

2. Start PostgreSQL (Docker):

   ```bash
   docker compose up -d        # postgres:16 on localhost:5432
   ```

3. Create the schema and seed demo data:

   ```bash
   npx prisma migrate dev --name init   # creates tables + generates client
   npx prisma db seed                   # optional: same demo garden as demo mode
   ```

4. Run the app:

   ```bash
   npm run dev
   ```

The header badge disappears once you're on a real database. Handy scripts: `npm run db:up`, `npm run db:migrate`, `npm run db:seed`.

## How growth works

- **Stage** = f(current streak): `0 → Seedling`, `1+ → Sprout`, `3+ → Growing`, `7+ → Budding`, `14+ → Blooming`, `30+ → Flourishing`.
- **Streak** = consecutive checked days ending today (or yesterday if today isn't checked yet).
- **Unlocks** = your longest streak on record across all habits; each species has a milestone.
- Check-in dates are stored as local-day strings (`YYYY-MM-DD`), which keeps streak math timezone-proof.

## Project structure

```
prisma/
  schema.prisma        # Habit + Checkin models (PostgreSQL)
  seed.ts              # seeds the demo garden into a real DB
src/
  app/
    page.tsx           # the garden (plants + today's checklist + stats)
    habits/            # habit list, create, detail (heatmap, edit, delete)
    greenhouse/        # species unlock gallery
    actions.ts         # server actions (toggle check-in, CRUD)
    layout.tsx         # app shell, theme init, unlock toaster
  components/
    PlantSvg.tsx       # procedural SVG renderer: 8 species x 6 stages
    GardenBed.tsx      # sky, sun, soil, and the row of plants
    CheckButton.tsx    # optimistic check-off with confetti burst
    CalendarHeatmap.tsx, HabitForm.tsx, ...
  lib/
    species.ts         # species catalog, milestones, stage thresholds
    streaks.ts         # streak/stage/stats math (pure functions)
    demo-data.ts       # deterministic demo dataset generator
    db/
      repo.ts          # storage interface + demo/real switch
      memory.ts        # in-memory demo store (auto-seeded)
      prisma-repo.ts   # PostgreSQL implementation
docker-compose.yml     # postgres:16 for local development
.env.example           # documents every variable
```

## Notes

- `npm run build` needs **no database**: DB access happens only in request-time server code and every data-backed route forces dynamic rendering.
- Demo-mode writes are in-memory per server process; restart to reset the demo garden.
