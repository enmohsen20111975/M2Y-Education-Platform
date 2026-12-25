import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  __m2yPrisma: PrismaClient | undefined;
};

function createClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

/**
 * Canonical Prisma client access (Constitution §8: all DB access goes through
 * the DAL in src/core/db — this is the ONLY module allowed to hold a client).
 *
 * Instantiated lazily so that build/CLI steps (next build, seed) never require
 * DATABASE_URL unless a query is actually executed.
 */
export function getDb(): PrismaClient {
  if (!globalForPrisma.__m2yPrisma) {
    globalForPrisma.__m2yPrisma = createClient();
  }
  return globalForPrisma.__m2yPrisma;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getDb();
    const value = Reflect.get(client as unknown as object, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
