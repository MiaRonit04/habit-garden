import { PrismaClient } from "@prisma/client";

/**
 * Lazy PrismaClient singleton. Only ever constructed when DATABASE_URL is
 * set (see repo.ts), and only at request time — never during `next build`.
 */

const g = globalThis as typeof globalThis & { __habitGardenPrisma?: PrismaClient };

export function getPrismaClient(): PrismaClient {
  if (!g.__habitGardenPrisma) {
    g.__habitGardenPrisma = new PrismaClient();
  }
  return g.__habitGardenPrisma;
}
