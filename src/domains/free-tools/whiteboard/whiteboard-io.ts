import { z } from "zod";
import { WB_GLYPHS, type WhiteboardDoc } from "./types";

/**
 * Zod save/load schema for whiteboard documents (S3-OPERA MEGA-F). The JSON
 * round-trip is validated on load: unknown kinds, bad versions, non-finite
 * coordinates or foreign payloads are rejected loudly instead of corrupting
 * the canvas.
 */

const pointSchema = z.object({ x: z.number(), y: z.number() });
const baseSchema = z.object({
  id: z.string().min(1),
  color: z.string().min(1),
  strokeWidth: z.number().positive().max(24),
});

const elementSchema = z.discriminatedUnion("kind", [
  baseSchema.extend({ kind: z.literal("stroke"), points: z.array(pointSchema).min(2) }),
  baseSchema.extend({ kind: z.literal("line"), x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number() }),
  baseSchema.extend({ kind: z.literal("arrow"), x1: z.number(), y1: z.number(), x2: z.number(), y2: z.number() }),
  baseSchema.extend({ kind: z.literal("rect"), x: z.number(), y: z.number(), width: z.number().positive(), height: z.number().positive(), fill: z.string().nullable() }),
  baseSchema.extend({ kind: z.literal("ellipse"), x: z.number(), y: z.number(), width: z.number().positive(), height: z.number().positive(), fill: z.string().nullable() }),
  baseSchema.extend({ kind: z.literal("block"), glyph: z.enum(WB_GLYPHS as unknown as [string, ...string[]]), x: z.number(), y: z.number(), width: z.number().positive(), height: z.number().positive(), label: z.string() }),
  baseSchema.extend({ kind: z.literal("text"), x: z.number(), y: z.number(), text: z.string().max(2000), fontSize: z.number().positive().max(96) }),
]);

export const whiteboardDocSchema = z.object({
  version: z.literal(1),
  grid: z.boolean(),
  gridSize: z.number().positive().max(200),
  elements: z.array(elementSchema).max(2000),
});

export type WhiteboardParseResult =
  | { ok: true; doc: WhiteboardDoc }
  | { ok: false; error: string };

export function serializeWhiteboardDoc(doc: WhiteboardDoc): string {
  return JSON.stringify(whiteboardDocSchema.parse(doc));
}

/** Validates and parses a saved JSON string; never throws for bad input. */
export function parseWhiteboardDoc(raw: string): WhiteboardParseResult {
  try {
    const parsed: unknown = JSON.parse(raw);
    const doc = whiteboardDocSchema.parse(parsed) as WhiteboardDoc;
    return { ok: true, doc };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  }
}

export function isValidWhiteboardDoc(doc: unknown): doc is WhiteboardDoc {
  return whiteboardDocSchema.safeParse(doc).success;
}
