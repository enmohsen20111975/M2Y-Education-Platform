import { MATH_CHEATSHEETS } from "./math-cheatsheets";
import { PHYSICS_CHEATSHEETS } from "./physics-cheatsheets";
import {
  CHEATSHEET_SUBJECTS,
  CHEATSHEET_SUBJECT_LABELS,
  CheatsheetSchema,
  type Cheatsheet,
  type CheatsheetSubject,
} from "./types";

/**
 * Cheat-sheet registry (S2-OPERA): the 8 Thanaweya Amma math & physics unit
 * sheets, validated once through the canonical schema at import (loud failure
 * on any drift), served through typed getters and filter helpers used by the
 * studio UI and the wave tests.
 */

const RAW_SHEETS: readonly Cheatsheet[] = [...MATH_CHEATSHEETS, ...PHYSICS_CHEATSHEETS];

function loadSheets(): ReadonlyMap<string, Cheatsheet> {
  const byId = new Map<string, Cheatsheet>();
  for (const raw of RAW_SHEETS) {
    const parsed = CheatsheetSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Invalid cheat sheet "${raw.id}": ${parsed.error.issues.map((i) => `${i.path.join(".")} — ${i.message}`).join("; ")}`);
    }
    if (byId.has(parsed.data.id)) {
      throw new Error(`Duplicate cheat sheet id "${parsed.data.id}" in the canonical registry.`);
    }
    byId.set(parsed.data.id, parsed.data);
  }
  if (byId.size !== 8) {
    throw new Error(`Expected exactly 8 cheat sheets (4 math + 4 physics), found ${byId.size}.`);
  }
  return byId;
}

const SHEETS: ReadonlyMap<string, Cheatsheet> = loadSheets();

/** All 8 validated cheat sheets in registry order (4 math then 4 physics). */
export function listCheatsheets(): readonly Cheatsheet[] {
  return [...SHEETS.values()];
}

/** Filter helper: the 4 sheets of one subject (math | physics). */
export function getUnitsBySubject(subject: CheatsheetSubject): readonly Cheatsheet[] {
  return [...SHEETS.values()].filter((sheet) => sheet.subject === subject);
}

/** One sheet by id; throws loudly on an unknown id (Constitution §11.6). */
export function getCheatsheet(id: string): Cheatsheet {
  const sheet = SHEETS.get(id);
  if (!sheet) throw new Error(`No cheat sheet registered with id "${id}".`);
  return sheet;
}

/** True when the id exists (studio previews / safe lookups). */
export function hasCheatsheet(id: string): boolean {
  return SHEETS.has(id);
}

export { CHEATSHEET_SUBJECTS, CHEATSHEET_SUBJECT_LABELS };
export type { Cheatsheet, CheatsheetSubject };
