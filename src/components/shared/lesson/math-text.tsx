import katex from "katex";
import "katex/dist/katex.min.css";
import { cn } from "@/lib/utils";

/**
 * Canonical math & BiDi rendering engine (Wave UX-1).
 *
 * Every learner-facing string in lessons & quizzes flows through `MathText`:
 *  - `$$...$$` / `$...$` segments render via KaTeX inside `dir="ltr"` isolated
 *    containers — raw LaTeX never reaches the learner visually.
 *  - Latin/Greek technical tokens (acronyms, units, plain-text equations) are
 *    isolated with `<bdi dir="ltr">` so RTL punctuation & parentheses never
 *    flip or collide inside Arabic prose.
 *  - Legacy naked LaTeX (school curriculum list items, e.g. `x = \frac{...}`)
 *    is detected and rendered as math instead of leaking as raw text.
 *
 * All transforms are pure functions over strings — unit-testable in node.
 */

// ─────────────────────────── HTML escaping ───────────────────────────

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes prose so the HTML-string pipeline can never inject markup. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

// ─────────────────────────── KaTeX rendering ───────────────────────────

/**
 * Renders one LaTeX string through KaTeX (never throws — invalid input stays
 * readable) wrapped in a `dir="ltr"` BiDi-isolated container.
 */
export function renderLatexHtml(latex: string, displayMode: boolean): string {
  let inner: string;
  try {
    inner = katex.renderToString(latex, { throwOnError: false, strict: false, displayMode });
  } catch {
    inner = `<code>${escapeHtml(latex)}</code>`;
  }
  return `<bdi dir="ltr">${inner}</bdi>`;
}

// ─────────────────────────── BiDi token isolation ───────────────────────────

/**
 * Characters that form an LTR technical atom: Latin letters & digits, Greek
 * letters, digit-adjacent math symbols, %, super/subscripts and unit marks.
 */
const LTR_ATOMS =
  "A-Za-z0-9%\u0370-\u03FF\u00B0\u00B1\u00B2\u00B3\u00B9\u00B5\u2070\u2074-\u2079" +
  "\u2080-\u2089\u00D7\u00F7\u2212\u221A\u221E\u2211\u222B\u2248\u2260\u2264\u2265\u2190-\u2194";

/** Additional connector characters allowed INSIDE one LTR run (not at edges). */
const LTR_INNER = `${LTR_ATOMS} .,:;+'"()\\[\\]{}<>=/*^~!?&#@|\\-\u2013\u2014\u00B7_`;

/** A maximal LTR run: edge atoms with connectors inside (spaces allowed). */
const LTR_RUN_SOURCE = `[${LTR_ATOMS}][${LTR_INNER}]*[${LTR_ATOMS}]|[${LTR_ATOMS}]`;

/** Runs are isolated when they carry a strong LTR letter or a unit-like mark. */
const LTR_STRONG = /[A-Za-z\u0370-\u03FF%\u00B0]/;

/** LaTeX command sequences, e.g. \frac, \sqrt, \text, \Rightarrow. */
const LATEX_COMMAND_PATTERN = /\\[a-zA-Z]{2,}/;

/** True when a prose segment is really un-delimited LaTeX (legacy content). */
export function looksLikeNakedLatex(segment: string): boolean {
  return LATEX_COMMAND_PATTERN.test(segment);
}

/**
 * Escapes prose and wraps strong LTR runs in `<bdi dir="ltr">` so Latin
 * acronyms, units and plain-text equations never flip inside Arabic prose.
 */
export function isolateLatinRunsHtml(prose: string): string {
  const runRegex = new RegExp(LTR_RUN_SOURCE, "g");
  let html = "";
  let last = 0;
  let match = runRegex.exec(prose);
  while (match !== null) {
    html += escapeHtml(prose.slice(last, match.index));
    const run = match[0];
    html += LTR_STRONG.test(run) ? `<bdi dir="ltr">${escapeHtml(run)}</bdi>` : escapeHtml(run);
    last = match.index + run.length;
    if (runRegex.lastIndex === match.index) runRegex.lastIndex += 1;
    match = runRegex.exec(prose);
  }
  html += escapeHtml(prose.slice(last));
  return html;
}

// ─────────────────────────── Rich text pipeline ───────────────────────────

const DISPLAY_MATH_PATTERN = /\$\$([\s\S]+?)\$\$/;
const INLINE_MATH_PATTERN = /\$([^$\n]+?)\$/;

/** Renders one prose gap: legacy naked LaTeX becomes math, otherwise BiDi. */
function renderProseHtml(prose: string): string {
  if (looksLikeNakedLatex(prose)) {
    return renderLatexHtml(prose.trim(), false);
  }
  return isolateLatinRunsHtml(prose);
}

/** Renders text, emitting every `$...$` match as KaTeX inline math. */
function renderInlineMathLayer(text: string): string {
  const regex = new RegExp(INLINE_MATH_PATTERN.source, "g");
  let html = "";
  let last = 0;
  let match = regex.exec(text);
  while (match !== null) {
    html += renderProseHtml(text.slice(last, match.index));
    html += renderLatexHtml((match[1] ?? "").trim(), false);
    last = match.index + match[0].length;
    if (regex.lastIndex === match.index) regex.lastIndex += 1;
    match = regex.exec(text);
  }
  html += renderProseHtml(text.slice(last));
  return html;
}

/**
 * Full rich-text transform: `$$...$$` display math first, then inline math
 * inside the remaining prose gaps, then BiDi isolation on pure prose. The
 * result is an HTML string safe for `dangerouslySetInnerHTML` because every
 * prose gap is escaped and every math segment is KaTeX-generated.
 */
export function renderRichTextHtml(source: string): string {
  const regex = new RegExp(DISPLAY_MATH_PATTERN.source, "g");
  let html = "";
  let last = 0;
  let match = regex.exec(source);
  while (match !== null) {
    html += renderInlineMathLayer(source.slice(last, match.index));
    html += renderLatexHtml((match[1] ?? "").trim(), true);
    last = match.index + match[0].length;
    if (regex.lastIndex === match.index) regex.lastIndex += 1;
    match = regex.exec(source);
  }
  html += renderInlineMathLayer(source.slice(last));
  return html;
}

// ─────────────────────────── React components ───────────────────────────

export interface MathTextProps {
  children: string;
  className?: string;
}

/**
 * Renders learner text (Arabic prose, mixed BiDi content, `$`/`$$` math) as
 * clean HTML. No hooks, no state — safe in server and client trees.
 */
export function MathText({ children, className }: MathTextProps) {
  return (
    <span
      dir="auto"
      className={cn("m2y-math-text", className)}
      dangerouslySetInnerHTML={{ __html: renderRichTextHtml(children) }}
    />
  );
}

export interface MathFormulaProps {
  latex: string;
  className?: string;
}

/** Display-mode LaTeX formula block (horizontal scroll on overflow). */
export function MathFormula({ latex, className }: MathFormulaProps) {
  return (
    <div
      dir="ltr"
      className={cn("m2y-math-block text-center", className)}
      dangerouslySetInnerHTML={{ __html: renderLatexHtml(latex, true) }}
    />
  );
}
