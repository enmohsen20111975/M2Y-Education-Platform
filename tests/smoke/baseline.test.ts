import { describe, expect, it } from "vitest";
import { PRODUCTS, getProductById } from "@/core/products/registry";
import { getCopy } from "@/lib/i18n";

describe("M2Y Platform Wave 1 Baseline", () => {
  it("registers all three canonical commercial products in priority order", () => {
    expect(PRODUCTS.map((p) => p.id)).toEqual(["certifications", "engineering", "school"]);
    expect(PRODUCTS.map((p) => p.priority)).toEqual([1, 2, 3]);
  });

  it("resolves products by canonical id", () => {
    expect(getProductById("certifications").href).toBe("/certifications");
    expect(getProductById("engineering").href).toBe("/engineering");
    expect(getProductById("school").href).toBe("/school");
  });

  it("provides both Arabic and English UI copy", () => {
    expect(getCopy("ar").brand).toBe("M2Y Education");
    expect(getCopy("en").brand).toBe("M2Y Education");
  });
});
