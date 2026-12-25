/**
 * Canonical seed for M2Y Education Platform (Wave 2).
 *
 * Seeds the three canonical products (CERTIFICATIONS, ENGINEERING, SCHOOL)
 * idempotently — safe to run any number of times. Product definitions are
 * derived from the single canonical registry (src/core/products/registry.ts).
 *
 * Usage: npm run db:seed
 * Requires DATABASE_URL; loads .env / .env.local when present (never committed).
 */

import {
  CANONICAL_PRODUCT_SLUGS,
  ensureSeedProducts,
  getDbProductSeedDefinitions,
} from "../src/core/db/products";

function loadLocalEnv(): void {
  if (process.env.DATABASE_URL) return;
  for (const envFile of [".env", ".env.local"]) {
    try {
      process.loadEnvFile(envFile);
    } catch {
      // env file missing — skip; DATABASE_URL may come from the shell environment
    }
    if (process.env.DATABASE_URL) return;
  }
}

async function main(): Promise<void> {
  loadLocalEnv();
  if (!process.env.DATABASE_URL) {
    console.error(
      "[seed] DATABASE_URL is required. Copy .env.example to .env and set DATABASE_URL (see .env.example).",
    );
    process.exit(1);
  }

  const definitions = getDbProductSeedDefinitions();
  const expected = CANONICAL_PRODUCT_SLUGS.length;
  if (definitions.length !== expected) {
    throw new Error(
      `[seed] canonical registry mismatch: expected ${expected} products, found ${definitions.length}.`,
    );
  }

  const result = await ensureSeedProducts();
  console.log(`[seed] ensured products: ${result.slugs.join(", ")}`);
  if (result.total !== expected) {
    throw new Error(
      `[seed] unexpected product count after seeding: expected ${expected}, found ${result.total}.`,
    );
  }
  console.log(`[seed] idempotency verified: total products = ${result.total}`);
}

main()
  .then(() => {
    console.log("[seed] done.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("[seed] failed:", error);
    process.exit(1);
  });
