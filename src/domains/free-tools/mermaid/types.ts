/**
 * Mermaid Diagram-as-Code contract (S3-OPERA). Templates are hand-written,
 * deterministic, valid Mermaid 11 sources — no code generation, no AI. The
 * studio renders with `securityLevel: "strict"` so labels are escaped and
 * click handling is disabled; the structural validator below is defense in
 * depth, never a substitute for the strict sandbox.
 */

export type MermaidDiagramKind = "flowchart" | "sequence" | "state" | "gantt" | "mindmap" | "er";

export interface MermaidTemplate {
  id: string;
  nameAr: string;
  nameEn: string;
  categoryAr: string;
  categoryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  code: string;
}

export interface MermaidStructureCheck {
  ok: boolean;
  kind: MermaidDiagramKind | null;
  reason: string | null;
}

/** First-token → kind map (the only diagram kinds M2Y ships templates for). */
export const MERMAID_KIND_FIRST_TOKENS: Readonly<Record<MermaidDiagramKind, readonly string[]>> = {
  flowchart: ["flowchart", "graph"],
  sequence: ["sequenceDiagram"],
  state: ["stateDiagram-v2", "stateDiagram"],
  gantt: ["gantt"],
  mindmap: ["mindmap"],
  er: ["erDiagram"],
};

/** Phrases that must never enter any shipped template (XSS hardening). */
export const MERMAID_FORBIDDEN_SNIPPETS: readonly string[] = [
  "<script",
  "javascript:",
  "onclick",
  "onerror",
  "onload=",
  "<iframe",
  "<img",
];
