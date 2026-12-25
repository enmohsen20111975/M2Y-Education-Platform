import { createTool, listToolsByProduct } from "@/core/db/tools";
import type { CanonicalProductSlug } from "@/core/db/products";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";

/**
 * Bridges the canonical in-code calculator registry to the W2 Tool/ToolRun
 * DAL (Constitution §8 — DB access only via src/core/db). Tool rows are
 * created lazily and idempotently per calculator slug, bound to the
 * ENGINEERING product, so saving a run never fails because seeding was not
 * run. This file is API-layer glue and lives under the engineering routes.
 */

const TOOL_PRODUCT: CanonicalProductSlug = "ENGINEERING";

export async function ensureEngineeringToolRows(): Promise<Map<string, string>> {
  const slugToToolId = new Map<string, string>();

  const existing = await listToolsByProduct(TOOL_PRODUCT, { activeOnly: false });
  for (const tool of existing) {
    slugToToolId.set(tool.slug, tool.id);
  }

  for (const calculator of CALCULATORS) {
    if (slugToToolId.has(calculator.slug)) continue;
    const created = await createTool({
      productSlug: TOOL_PRODUCT,
      slug: calculator.slug,
      nameAr: calculator.nameAr,
      nameEn: calculator.nameEn,
    });
    slugToToolId.set(created.slug, created.id);
  }

  return slugToToolId;
}
