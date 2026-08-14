/**
 * Seeds a real PostgreSQL database with the same demo dataset used by the
 * in-memory demo mode. Run with: npx prisma db seed
 */
import { PrismaClient } from "@prisma/client";
import { DEMO_HABITS, generateHistory } from "../src/lib/demo-data";
import { todayKey } from "../src/lib/dates";

const prisma = new PrismaClient();

async function main() {
  const today = todayKey();

  const existing = await prisma.habit.count();
  if (existing > 0) {
    console.log(`Database already has ${existing} habit(s) — skipping seed.`);
    return;
  }

  for (let i = 0; i < DEMO_HABITS.length; i++) {
    const spec = DEMO_HABITS[i];
    const dates = generateHistory(spec, today);
    const habit = await prisma.habit.create({
      data: {
        name: spec.name,
        emoji: spec.emoji,
        species: spec.species,
        sortOrder: i,
        createdAt: new Date(Date.now() - 90 * 86_400_000),
      },
    });
    await prisma.checkin.createMany({
      data: dates.map((date) => ({ habitId: habit.id, date })),
    });
    console.log(`Seeded "${spec.name}" with ${dates.length} check-ins.`);
  }

  console.log("Seed complete. Your garden is ready to grow.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
