import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// Node tests never need the real stylesheet; the project PostCSS/Tailwind
// pipeline is Next-build-only. Stub the CSS module so the pure engine loads.
vi.mock("katex/dist/katex.min.css", () => ({}));

import {
  MathFormula,
  MathText,
  escapeHtml,
  isolateLatinRunsHtml,
  looksLikeNakedLatex,
  renderLatexHtml,
  renderRichTextHtml,
} from "@/components/shared/lesson/math-text";
import {
  calloutBlockSchema,
  diagramBlockSchema,
  examTipBlockSchema,
  formulaBlockSchema,
  headingBlockSchema,
  keyPointsBlockSchema,
  lessonBlockSchema,
  listBlockSchema,
  mindMapBlockSchema,
  paragraphBlockSchema,
  pillarContentSchema,
  workedExampleBlockSchema,
} from "@/domains/certifications/content-schema";

const renderMarkup = (element: React.ReactElement): string => renderToStaticMarkup(element);

/**
 * Strips the hidden MathML layer (KaTeX embeds the original LaTeX in a
 * visually-hidden `<annotation>` for screen readers — a11y by design) so
 * assertions target exactly what the learner sees.
 */
function visibleHtml(html: string): string {
  return html.replace(/class="katex-mathml"[^>]*>[\s\S]*?<\/span>/g, "");
}

// ───────────── 1. KaTeX inline & display rendering ─────────────

describe("KaTeX math rendering", () => {
  it("renders inline $...$ math through KaTeX inside a dir=ltr container", () => {
    const html = renderRichTextHtml("السرعة $v = a \\cdot t$ مقاسة بالوحدات الأساسية.");
    expect(html).toContain('class="katex"');
    expect(html).toContain('<bdi dir="ltr">');
    expect(html).not.toContain("$$");
    expect(html).not.toContain("$v");
  });

  it("renders $$...$$ display math with katex-display and zero raw $$", () => {
    const html = renderRichTextHtml("قانون أينشتاين: $$E = mc^2$$ يربط الكتلة بالطاقة.");
    expect(html).toContain("katex-display");
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("$$");
  });

  it("renders bare LaTeX through renderLatexHtml (display mode)", () => {
    const html = renderLatexHtml("x = \\frac{-b \\pm \\sqrt{b^{2}-4ac}}{2a}", true);
    expect(html).toContain("katex-display");
    expect(html).toContain('<bdi dir="ltr">');
    expect(html.startsWith("<bdi dir=\"ltr\">")).toBe(true);
  });

  it("never leaks raw LaTeX visually for the quadratic formula", () => {
    const html = renderRichTextHtml("حل المعادلة $$x = \\frac{-b \\pm \\sqrt{b^{2}-4ac}}{2a}$$ أولاً.");
    expect(html).toContain("katex-display");
    expect(html).not.toContain("$$");
    expect(visibleHtml(html)).not.toContain("frac{");
    expect(visibleHtml(html)).not.toContain("\\sqrt");
  });

  it("MathText component renders math HTML (React integration)", () => {
    const html = renderMarkup(createElement(MathText, null, "القيمة $x^2$ تعني مربع العدد."));
    expect(html).toContain('class="katex"');
    expect(html).toContain("<span");
    expect(html).not.toContain("$x^2");
  });

  it("MathFormula component renders display math with scroll container", () => {
    const html = renderMarkup(createElement(MathFormula, { latex: "\\int_a^b f(x)\\,dx" }));
    expect(html).toContain("katex-display");
    expect(html).toContain('dir="ltr"');
  });

  it("escapeHtml neutralizes markup injection in prose", () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;",
    );
  });
});

// ───────────── 2. BiDi token isolation ─────────────

describe("BiDi Latin token isolation", () => {
  it("wraps English acronyms in Arabic prose with <bdi dir=\"ltr\">", () => {
    const html = renderRichTextHtml("شهادة CMRP معتمدة من SMRP عالمياً.");
    expect(html).toContain('<bdi dir="ltr">CMRP</bdi>');
    expect(html).toContain('<bdi dir="ltr">SMRP</bdi>');
  });

  it("keeps multi-token standards like ISO 55000 inside one isolation", () => {
    const html = isolateLatinRunsHtml("معيار ISO 55000 لإدارة الأصول");
    expect(html).toContain('<bdi dir="ltr">ISO 55000</bdi>');
  });

  it("isolates mixed acronyms and units (MTBF, OEE, m/s²)", () => {
    const html = renderRichTextHtml("متوسط MTBF ومعدل OEE بسرعة m/s² ثابتة.");
    expect(html).toContain('<bdi dir="ltr">MTBF</bdi>');
    expect(html).toContain('<bdi dir="ltr">OEE</bdi>');
    expect(html).toContain('<bdi dir="ltr">m/s²</bdi>');
  });

  it("keeps plain-text equations as one LTR island", () => {
    const html = isolateLatinRunsHtml("بما أن x₁ = 3 و x₂ = 2");
    expect(html).toContain('<bdi dir="ltr">x₁ = 3</bdi>');
    expect(html).toContain('<bdi dir="ltr">x₂ = 2</bdi>');
  });

  it("leaves pure Arabic prose untouched (no bdi)", () => {
    const html = isolateLatinRunsHtml("نص عربي خالص بدون أي مصطلح أجنبي");
    expect(html).not.toContain("<bdi");
    expect(html).toContain("نص عربي خالص");
  });

  it("escapes markup so no HTML injection is possible", () => {
    const html = isolateLatinRunsHtml("قيمة <b> مهمة مع R&D");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;");
    expect(html).toContain("&gt;");
    expect(html).toContain('<bdi dir="ltr">R&amp;D</bdi>');
  });

  it("MathText isolates Latin tokens in the rendered component", () => {
    const html = renderMarkup(createElement(MathText, null, "شهادة CMRP من SMRP"));
    expect(html).toContain('<bdi dir="ltr">CMRP</bdi>');
    expect(html).toContain('<bdi dir="ltr">SMRP</bdi>');
  });
});

// ───────────── Legacy naked-LaTeX rescue (school curriculum) ─────────────

describe("Naked LaTeX auto-detection", () => {
  it("detects LaTeX command sequences", () => {
    expect(looksLikeNakedLatex("x = \\frac{-b}{2a}")).toBe(true);
    expect(looksLikeNakedLatex("\\text{المماس} \\perp r")).toBe(true);
    expect(looksLikeNakedLatex("نص عربي عادي بدون أوامر")).toBe(false);
  });

  it("renders school-style naked LaTeX list items as math, not text", () => {
    const html = renderRichTextHtml("x = \\frac{-b \\pm \\sqrt{b^{2}-4ac}}{2a}");
    expect(html).toContain('class="katex"');
    expect(html).toContain('<bdi dir="ltr">');
  });

  it("renders \\text{...} Arabic formulas through KaTeX", () => {
    const html = renderRichTextHtml("\\text{المماس} \\perp r \\text{ عند نقطة التماس}");
    expect(html).toContain('class="katex"');
    expect(visibleHtml(html)).not.toContain("\\text");
  });
});

// ───────────── 3. Zod validation: legacy + new pedagogical blocks ─────────────

const legacyBlocks = [
  { type: "heading", text: "لماذا الاعتمادية أداة ربح؟", level: 2 },
  { type: "paragraph", text: "الاعتمادية R&B أساس إدارة الأصول الحديثة." },
  { type: "list", items: ["العنصر الأول", "العنصر الثاني"], ordered: true },
  { type: "callout", variant: "tip", title: "فائدة", text: "ابدأ بالتحليل الأول." },
  {
    type: "key-points",
    items: ["النقطة الأولى", "النقطة الثانية", "النقطة الثالثة"],
  },
] as const;

const newBlocks = [
  {
    type: "formula",
    title: "قانون نيوتن الثاني",
    latex: "F = m \\cdot a",
    variables: [
      { symbol: "$F$", meaning: "القوة", unit: "N" },
      { symbol: "$m$", meaning: "الكتلة", unit: "kg" },
    ],
    note: "تُطبَّق فقط في الأطر المرجعية القصورية.",
  },
  {
    type: "worked-example",
    title: "مثال محلول: سرعة السقوط",
    given: ["السرعة الابتدائية $v_0 = 0$", "التسارع $a = 9.8\\,m/s^2$"],
    steps: [
      { label: "اختيار القانون", detail: "نستخدم معادلة الحركة", math: "v = v_0 + a\\,t" },
      { label: "التعويض", detail: "نعوّض بالقيم المعطاة" },
    ],
    result: "السرعة بعد ثانيتين تساوي $19.6\\,m/s$.",
    teacherNote: "انتبه لوحدات القياس قبل التعويض.",
  },
  {
    type: "mind-map",
    title: "خريطة مفاهيم الاعتمادية",
    root: "الاعتمادية المركزية",
    branches: [
      { label: "الصيانة", color: "emerald", children: ["الوقائية", "التصحيحية"] },
      { label: "التحليل", color: "violet", children: ["RCA", "FMEA"] },
      { label: "المقاييس", children: ["MTBF", "OEE"] },
    ],
  },
  {
    type: "diagram",
    title: "دورة التحسين المستمر",
    caption: "تتكرر الدورة حتى بلوغ الهدف.",
    variant: "cycle",
    nodes: [
      { id: "plan", label: "التخطيط", detail: "تحديد الأهداف" },
      { id: "do", label: "التنفيذ" },
      { id: "check", label: "القياس" },
    ],
  },
  {
    type: "exam-tip",
    tip: "اقرأ وحدات السؤال قبل الحل.",
    commonMistake: "خلط السرعة المتوسطة بالمتجهة.",
  },
] as const;

describe("Zod validation of lesson blocks", () => {
  it("validates all legacy block types via their own schemas", () => {
    expect(headingBlockSchema.parse(legacyBlocks[0]).type).toBe("heading");
    expect(paragraphBlockSchema.parse(legacyBlocks[1]).type).toBe("paragraph");
    expect(listBlockSchema.parse(legacyBlocks[2]).type).toBe("list");
    expect(calloutBlockSchema.parse(legacyBlocks[3]).type).toBe("callout");
    expect(keyPointsBlockSchema.parse(legacyBlocks[4]).type).toBe("key-points");
  });

  it("validates all 5 new pedagogical blocks via the extended union", () => {
    for (const block of newBlocks) {
      const parsed = lessonBlockSchema.parse(block);
      expect(parsed.type).toBe(block.type);
    }
    expect(formulaBlockSchema.parse(newBlocks[0]).type).toBe("formula");
    expect(workedExampleBlockSchema.parse(newBlocks[1]).type).toBe("worked-example");
    expect(mindMapBlockSchema.parse(newBlocks[2]).type).toBe("mind-map");
    expect(diagramBlockSchema.parse(newBlocks[3]).type).toBe("diagram");
    expect(examTipBlockSchema.parse(newBlocks[4]).type).toBe("exam-tip");
  });

  it("allows optional fields to be omitted in new blocks", () => {
    expect(lessonBlockSchema.parse({ type: "formula", latex: "E = mc^2" }).type).toBe("formula");
    expect(
      lessonBlockSchema.parse({ type: "exam-tip", title: "تنبيه", tip: "راجع الوحدات." }).type,
    ).toBe("exam-tip");
    expect(() =>
      mindMapBlockSchema.parse({
        type: "mind-map",
        title: "خريطة",
        root: "الجذر",
        branches: [{ label: "فرع", color: "purple", children: [] }],
      }),
    ).toThrow();
    expect(() =>
      diagramBlockSchema.parse({
        type: "diagram",
        title: "مخطط",
        variant: "flow",
        nodes: [{ id: "only", label: "عقدة وحيدة" }],
      }),
    ).toThrow();
  });

  it("rejects unknown block types", () => {
    expect(() => lessonBlockSchema.parse({ type: "sidebar", text: "غريب" })).toThrow();
  });

  it("keeps 100% backward compatibility with the shipped CMRP content", () => {
    const pillarFiles = [
      "pillar-01-business-management.json",
      "pillar-02-manufacturing-process-reliability.json",
      "pillar-03-equipment-reliability.json",
      "pillar-04-organization-leadership.json",
      "pillar-05-work-management.json",
    ];
    const contentRoot = fileURLToPath(new URL("../../content/certifications/cmrp/", import.meta.url));
    for (const fileName of pillarFiles) {
      const pillar = JSON.parse(readFileSync(`${contentRoot}${fileName}`, "utf8")) as unknown;
      expect(() => pillarContentSchema.parse(pillar)).not.toThrow();
    }
  });
});
