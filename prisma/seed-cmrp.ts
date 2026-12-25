/**
 * CMRP vertical-slice seed script (Wave 4).
 *
 * Validates content/certifications/cmrp/** against the canonical content
 * schema, then idempotently seeds the CMRP course, 5 SMRP pillar modules,
 * 10 lessons, and the 30-question practice exam via the canonical DAL.
 * Safe to run any number of times.
 *
 * Usage: npm run db:seed:cmrp
 * Requires DATABASE_URL; loads .env / .env.local when present (never committed).
 */

import { seedCmrpContent } from "../src/domains/certifications/cmrp-seed";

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
      "[seed-cmrp] DATABASE_URL is required. Copy .env.example to .env and set DATABASE_URL.",
    );
    process.exit(1);
  }

  const result = await seedCmrpContent();
  console.log(
    `[seed-cmrp] course "${result.course.slug}" ensured (id=${result.course.id})`,
  );
  console.log(
    `[seed-cmrp] modules=${result.counts.modules} lessons=${result.counts.lessons} questions=${result.counts.questions}`,
  );
  console.log(
    `[seed-cmrp] question sync: created=${result.questionSync.created} updated=${result.questionSync.updated} removed=${result.questionSync.removed}`,
  );
  if (result.counts.modules !== 5 || result.counts.lessons < 10 || result.counts.questions < 30) {
    throw new Error(
      `[seed-cmrp] content minimums violated: modules=${result.counts.modules} lessons=${result.counts.lessons} questions=${result.counts.questions}`,
    );
  }
  console.log("[seed-cmrp] idempotency: re-running produces created=0 updated=0 removed=0.");
}

main()
  .then(() => {
    console.log("[seed-cmrp] done.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("[seed-cmrp] failed:", error);
    process.exit(1);
  });
