import { describe, expect, it } from "vitest";
import {
  createSamplePdf,
  formatPageRange,
  inspectPdf,
  mergePdfs,
  parsePageRange,
  PdfStudioError,
  splitPdf,
} from "@/domains/free-tools/pdf/pdf-service";

/**
 * Real in-memory pdf-lib coverage for the free PDF studio engine (Wave W7):
 * inspect, merge, split, range parsing, and loud failure paths.
 */

async function sample(label: string, pages: number): Promise<{ bytes: Uint8Array; label: string }> {
  const specs = Array.from({ length: pages }, (_, index) => ({
    widthPt: index % 2 === 0 ? 595 : 842, // A4 portrait / A4 landscape
    heightPt: index % 2 === 0 ? 842 : 595,
    label: `${label}-page-${index + 1}`,
  }));
  return { bytes: await createSamplePdf(specs), label };
}

function expectCode(run: () => unknown, code: string): void {
  try {
    run();
    expect.fail(`Expected PdfStudioError with code ${code}`);
  } catch (caught) {
    if (caught instanceof Error && caught.message.startsWith("Expected PdfStudioError")) throw caught;
    expect(caught).toBeInstanceOf(PdfStudioError);
    expect((caught as PdfStudioError).code).toBe(code);
  }
}

function isPdfStudioErrorWithCode(error: unknown, code: string): boolean {
  return error instanceof PdfStudioError && error.code === code;
}

describe("inspectPdf", () => {
  it("reports the page count and per-page sizes", async () => {
    const doc = await sample("inspect", 3);
    const inspection = await inspectPdf(doc.bytes, doc.label);
    expect(inspection.pageCount).toBe(3);
    expect(inspection.pages.map((page) => page.pageNumber)).toEqual([1, 2, 3]);
    expect(inspection.pages[0].widthPt).toBe(595);
    expect(inspection.pages[0].heightPt).toBe(842);
    expect(inspection.pages[1].widthPt).toBe(842);
    expect(inspection.pages[1].heightPt).toBe(595);
  });

  it("fails loudly for invalid and empty inputs", async () => {
    await expect(inspectPdf(new Uint8Array([1, 2, 3]), "junk")).rejects.toThrow(PdfStudioError);
    await expect(inspectPdf(new Uint8Array(), "empty")).rejects.toSatisfy((error) =>
      isPdfStudioErrorWithCode(error, "EMPTY_INPUT"),
    );
  });
});

describe("mergePdfs", () => {
  it("merges documents in order and preserves every page size", async () => {
    const first = await sample("A", 2);
    const second = await sample("B", 3);
    const merged = await mergePdfs([first, second]);
    const inspection = await inspectPdf(merged, "merged");
    expect(inspection.pageCount).toBe(5);
    // Order verified via alternating sizes: A pages (p,l) then B pages (p,l,p).
    const sizes = inspection.pages.map((page) => page.widthPt);
    expect(sizes).toEqual([595, 842, 595, 842, 595]);
  });

  it("fails loudly on an empty merge list or invalid member", async () => {
    await expect(mergePdfs([])).rejects.toSatisfy((error) => isPdfStudioErrorWithCode(error, "MERGE_EMPTY"));
    const valid = await sample("ok", 1);
    const junk = { bytes: new Uint8Array([9, 9, 9]), label: "junk.pdf" };
    await expect(mergePdfs([valid, junk])).rejects.toSatisfy((error) =>
      isPdfStudioErrorWithCode(error, "INVALID_PDF"),
    );
  });
});

describe("parsePageRange", () => {
  const pageCount = 6;

  it("parses single pages, ranges, and mixed specs (1-based → 0-based sorted)", () => {
    expect(parsePageRange("2", pageCount)).toEqual([1]);
    expect(parsePageRange("1-3,5", pageCount)).toEqual([0, 1, 2, 4]);
    expect(parsePageRange("5,2", pageCount)).toEqual([1, 4]);
  });

  it("collapses duplicate tokens", () => {
    expect(parsePageRange("1,1,2-3,3", pageCount)).toEqual([0, 1, 2]);
  });

  it("rejects empty, malformed, reversed, and out-of-range specs", () => {
    expectCode(() => parsePageRange("  ", pageCount), "EMPTY_RANGE");
    expectCode(() => parsePageRange("abc", pageCount), "INVALID_RANGE");
    expectCode(() => parsePageRange("3-1", pageCount), "INVALID_RANGE");
    expectCode(() => parsePageRange("1-2-3", pageCount), "INVALID_RANGE");
    expectCode(() => parsePageRange("0,2", pageCount), "INVALID_RANGE");
    expectCode(() => parsePageRange("7", pageCount), "PAGE_OUT_OF_RANGE");
    expectCode(() => parsePageRange("1-7", pageCount), "PAGE_OUT_OF_RANGE");
  });

  it("round-trips through formatPageRange", () => {
    const indices = parsePageRange("1-3,5", pageCount);
    expect(formatPageRange(indices)).toBe("1-3,5");
    expect(formatPageRange([3, 0, 2])).toBe("1,3-4");
    expect(formatPageRange([])).toBe("");
  });
});

describe("splitPdf", () => {
  it("extracts the requested pages into a standalone document", async () => {
    const doc = await sample("split", 5);
    const extracted = await splitPdf(doc.bytes, "1-3,5", doc.label);
    expect(extracted.pages).toEqual([1, 2, 3, 5]);
    expect(extracted.rangeSpec).toBe("1-3,5");
    const inspection = await inspectPdf(extracted.bytes, "extracted");
    expect(inspection.pageCount).toBe(4);
    expect(inspection.pages.map((page) => page.widthPt)).toEqual([595, 842, 595, 595]);
  });

  it("leaves the original document untouched", async () => {
    const doc = await sample("keep", 4);
    const before = await inspectPdf(doc.bytes, doc.label);
    await splitPdf(doc.bytes, "2-3", doc.label);
    const after = await inspectPdf(doc.bytes, doc.label);
    expect(after.pageCount).toBe(before.pageCount);
    expect(after.pages).toEqual(before.pages);
  });

  it("propagates invalid range errors", async () => {
    const doc = await sample("err", 2);
    await expect(splitPdf(doc.bytes, "", doc.label)).rejects.toSatisfy((error) =>
      isPdfStudioErrorWithCode(error, "EMPTY_RANGE"),
    );
    await expect(splitPdf(doc.bytes, "9", doc.label)).rejects.toSatisfy((error) =>
      isPdfStudioErrorWithCode(error, "PAGE_OUT_OF_RANGE"),
    );
  });
});
