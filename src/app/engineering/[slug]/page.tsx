import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCalculatorBySlug } from "@/domains/engineering/calculators/core/registry";
import { CalculatorToolView } from "./calculator-view";
import type { ToolMeta } from "../engineering-ui-helpers";

interface CalculatorPageProps {
  params: Promise<{ slug: string }>;
}

/** Server-side metadata for the dedicated calculator page. */
export async function generateMetadata({ params }: CalculatorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getCalculatorBySlug(slug);
  return {
    title: tool ? `${tool.nameAr} | M2Y Education` : "حاسبة غير معروفة | M2Y Education",
  };
}

/**
 * Dedicated calculator page (Wave W5 UI). The slug is resolved against the
 * canonical registry (same source the API routes use — no duplicated
 * contract); unknown slugs 404 immediately. The solver itself stays
 * server-side: the client view only adapts metadata and calls
 * POST /api/v1/engineering/tools/[slug]/run.
 */
export default async function CalculatorToolPage({ params }: CalculatorPageProps) {
  const { slug } = await params;
  const tool = getCalculatorBySlug(slug);
  if (!tool) notFound();

  const meta: ToolMeta = {
    slug: tool.slug,
    discipline: tool.discipline,
    nameAr: tool.nameAr,
    nameEn: tool.nameEn,
    descriptionAr: tool.descriptionAr,
    inputFields: tool.inputFields.map((field) => ({
      key: field.key,
      labelAr: field.labelAr,
      labelEn: field.labelEn,
      unit: field.unit,
      min: field.min,
      max: field.max,
      defaultValue: field.defaultValue,
      step: field.step,
      descriptionAr: field.descriptionAr,
    })),
    outputFields: tool.outputFields.map((field) => ({
      key: field.key,
      labelAr: field.labelAr,
      labelEn: field.labelEn,
      unit: field.unit,
    })),
    equations: tool.equations.map((equation) => ({
      id: equation.id,
      latex: equation.latex,
      descriptionAr: equation.descriptionAr,
    })),
    referenceExamples: tool.referenceExamples.map((example) => ({
      titleAr: example.titleAr,
      source: example.source,
      inputs: { ...example.inputs },
    })),
  };

  return <CalculatorToolView tool={meta} />;
}
