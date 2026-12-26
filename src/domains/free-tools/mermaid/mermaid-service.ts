import { MERMAID_TEMPLATES } from "./templates";
import {
  MERMAID_FORBIDDEN_SNIPPETS,
  MERMAID_KIND_FIRST_TOKENS,
  type MermaidDiagramKind,
  type MermaidStructureCheck,
  type MermaidTemplate,
} from "./types";

/**
 * Mermaid template registry & structural validator (S3-OPERA). Getters are
 * loud on unknown ids (Constitution §11.6). `checkStructure` validates the
 * first diagram token and hardens against markup injection BEFORE the code
 * ever reaches `mermaid.render` — which itself runs under
 * `securityLevel: "strict"`.
 */

export function listMermaidTemplates(): readonly MermaidTemplate[] {
  return MERMAID_TEMPLATES;
}

export function getMermaidTemplate(id: string): MermaidTemplate {
  const template = MERMAID_TEMPLATES.find((template) => template.id === id);
  if (!template) throw new Error(`No mermaid template registered with id "${id}".`);
  return template;
}

export function hasMermaidTemplate(id: string): boolean {
  return MERMAID_TEMPLATES.some((template) => template.id === id);
}

/** Detects the diagram kind from the first meaningful line. */
export function detectDiagramKind(code: string): MermaidDiagramKind | null {
  const firstLine = code
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0 && !line.startsWith("%%"));
  if (!firstLine) return null;
  const token = firstLine.split(/\s+/)[0];
  for (const [kind, tokens] of Object.entries(MERMAID_KIND_FIRST_TOKENS)) {
    if (tokens.includes(token)) return kind as MermaidDiagramKind;
  }
  return null;
}

/** Structural validation before rendering: kind + markup hardening. */
export function checkStructure(code: string): MermaidStructureCheck {
  const trimmed = code.trim();
  if (trimmed.length === 0) {
    return { ok: false, kind: null, reason: "empty" };
  }
  for (const snippet of MERMAID_FORBIDDEN_SNIPPETS) {
    if (trimmed.toLowerCase().includes(snippet.toLowerCase())) {
      return { ok: false, kind: null, reason: `forbidden markup: ${snippet}` };
    }
  }
  const kind = detectDiagramKind(trimmed);
  if (!kind) {
    return { ok: false, kind: null, reason: "unknown-first-token" };
  }
  return { ok: true, kind, reason: null };
}
