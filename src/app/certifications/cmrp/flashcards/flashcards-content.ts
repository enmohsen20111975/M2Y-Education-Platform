import fs from "node:fs";
import path from "node:path";
import { flashcardsFileSchema, type Flashcard } from "./flashcards-schema";

/**
 * Server-side loader for the CMRP active-learning flashcards
 * (content/certifications/cmrp/flashcards.json). Same documented contract as
 * the pillar content files: content files are the single source of truth and
 * every load validates through the canonical schema — an invalid file stops
 * the page loudly instead of serving broken study material. This module is
 * server-only (node:fs); the client component imports flashcards-schema.ts.
 */

export type { Flashcard } from "./flashcards-schema";
export { CMRP_PILLAR_LABELS, flashcardsFileSchema } from "./flashcards-schema";

export interface FlashcardsLoaded {
  cards: Flashcard[];
}

const FLASHCARDS_PATH = path.join(process.cwd(), "content", "certifications", "cmrp", "flashcards.json");

let cache: FlashcardsLoaded | null = null;

/**
 * Loads and validates the flashcards file (cached per process). Duplicate
 * card ids would silently break per-card mastery tracking in localStorage,
 * so they are rejected here at load time.
 */
function loadFlashcardsLoaded(): FlashcardsLoaded {
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(FLASHCARDS_PATH, "utf8"));
  } catch (error) {
    throw new Error(
      `[flashcards-content] failed to parse flashcards.json: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  const parsed = flashcardsFileSchema.parse(raw);

  const ids = new Set<string>();
  for (const card of parsed.cards) {
    if (ids.has(card.id)) {
      throw new Error(`[flashcards-content] duplicate flashcard id: ${card.id}`);
    }
    ids.add(card.id);
  }
  return { cards: parsed.cards };
}

/** Loads and validates all CMRP flashcards (cached per process). */
export function loadFlashcards(): FlashcardsLoaded {
  if (!cache) {
    cache = loadFlashcardsLoaded();
  }
  return cache;
}

/** Test-only escape hatch so content changes are picked up between runs. */
export function resetFlashcardsCacheForTests(): void {
  cache = null;
}
