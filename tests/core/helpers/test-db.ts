import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterAll } from "vitest";

/**
 * Per-test-file isolated SQLite database for vitest workers.
 * Vitest 3 uses the "forks" pool by default: every test file runs in its own
 * child process, so process.pid + a random suffix guarantees a unique DB file
 * and eliminates cross-file/parallel-worker locking conflicts.
 */

/**
 * Locates the repository root by walking up from the current working directory
 * until the canonical package manifest is found (robust against vitest's
 * virtual module URLs).
 */
function findRepoRoot(startDir: string): string {
  let current = path.resolve(startDir);
  for (;;) {
    const manifestPath = path.join(current, "package.json");
    if (fs.existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as { name?: string };
        if (manifest.name === "m2y-education-platform") return current;
      } catch {
        // unreadable manifest — keep walking up
      }
    }
    const parent = path.dirname(current);
    if (parent === current) {
      throw new Error(`Could not locate the M2Y-Education-Platform repo root from: ${startDir}`);
    }
    current = parent;
  }
}

export const REPO_ROOT = findRepoRoot(process.cwd());
const PRISMA_DIR = path.join(REPO_ROOT, "prisma");

const DB_SUFFIX = `${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
export const TEST_DATABASE_URL = `file:./w2-test-${DB_SUFFIX}.db`;

let ensured = false;

/** Removes DB files left by runs older than 1 hour (never touches live workers). */
function removeStaleTestDatabases(): void {
  try {
    const cutoff = Date.now() - 60 * 60 * 1000;
    for (const entry of fs.readdirSync(PRISMA_DIR)) {
      if (!/^w2-test-.*\.db$/.test(entry)) continue;
      const fullPath = path.join(PRISMA_DIR, entry);
      try {
        if (fs.statSync(fullPath).mtimeMs < cutoff) {
          fs.unlinkSync(fullPath);
        }
      } catch {
        // best-effort cleanup only
      }
    }
  } catch {
    // best-effort cleanup only
  }
}

/**
 * Pushes the canonical schema into the isolated test DB and exports the env
 * vars (DATABASE_URL, SESSION_SECRET) before any query or session signing.
 */
export function ensureTestDb(): void {
  if (ensured) return;
  removeStaleTestDatabases();
  process.env.DATABASE_URL = TEST_DATABASE_URL;
  process.env.SESSION_SECRET = process.env.SESSION_SECRET ?? "m2y-test-session-secret";
  execSync("npx prisma db push --skip-generate --force-reset", {
    cwd: REPO_ROOT,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
  ensured = true;
}

/**
 * Deletes this worker's DB file plus any SQLite sidecars (-journal/-wal/-shm)
 * left behind by the engine or a crashed connection (S1-FOX test hygiene:
 * `prisma/` must stay 100% clean after the suite finishes).
 */
export function cleanupTestDatabaseFiles(suffix: string = DB_SUFFIX): void {
  const candidates = [
    path.join(PRISMA_DIR, `w2-test-${suffix}.db`),
    path.join(PRISMA_DIR, `w2-test-${suffix}.db-journal`),
    path.join(PRISMA_DIR, `w2-test-${suffix}.db-wal`),
    path.join(PRISMA_DIR, `w2-test-${suffix}.db-shm`),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) fs.unlinkSync(candidate);
    } catch {
      // best-effort cleanup only
    }
  }
}

/**
 * Registered once per test file (module import happens during vitest
 * collection), so every suite that touches the helper deletes its own DB and
 * sidecars in afterAll — including suites that crashed mid-run (vitest runs
 * afterAll even on failures).
 */
afterAll(() => {
  cleanupTestDatabaseFiles();
});
