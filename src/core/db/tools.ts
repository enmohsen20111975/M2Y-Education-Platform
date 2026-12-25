import { db } from "./client";
import { ApiError } from "@/core/auth/errors";
import type { CanonicalProductSlug } from "./products";

/**
 * Canonical engineering tools DAL: tools are bound to a product and every run
 * is persisted per user with explicit status transitions.
 */

export interface ToolDto {
  id: string;
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string | null;
  isActive: boolean;
}

export async function createTool(input: {
  productSlug: CanonicalProductSlug;
  slug: string;
  nameAr: string;
  nameEn?: string | null;
  isActive?: boolean;
}): Promise<ToolDto> {
  const product = await db.product.findUnique({ where: { slug: input.productSlug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${input.productSlug}`);
  }
  const row = await db.tool.create({
    data: {
      productId: product.id,
      slug: input.slug,
      nameAr: input.nameAr,
      nameEn: input.nameEn ?? null,
      isActive: input.isActive ?? true,
    },
  });
  return row;
}

export async function listToolsByProduct(
  productSlug: CanonicalProductSlug,
  options?: { activeOnly?: boolean },
): Promise<ToolDto[]> {
  return db.tool.findMany({
    where: {
      product: { slug: productSlug },
      ...(options?.activeOnly ? { isActive: true } : {}),
    },
    orderBy: { createdAt: "asc" },
  });
}

export interface ToolRunDto {
  id: string;
  toolId: string;
  userId: string;
  status: "RUNNING" | "SUCCEEDED" | "FAILED";
  inputJson: string;
  outputJson: string | null;
}

function toRunDto(row: {
  id: string;
  toolId: string;
  userId: string;
  status: "RUNNING" | "SUCCEEDED" | "FAILED";
  inputJson: string;
  outputJson: string | null;
}): ToolRunDto {
  return {
    id: row.id,
    toolId: row.toolId,
    userId: row.userId,
    status: row.status,
    inputJson: row.inputJson,
    outputJson: row.outputJson,
  };
}

export async function startToolRun(input: {
  toolId: string;
  userId: string;
  inputs: Record<string, unknown>;
}): Promise<ToolRunDto> {
  const tool = await db.tool.findUnique({ where: { id: input.toolId } });
  if (!tool) {
    throw new ApiError("NOT_FOUND", 404, `Unknown tool id: ${input.toolId}`);
  }
  if (!tool.isActive) {
    throw new ApiError("CONFLICT", 409, `Tool ${tool.slug} is not active.`);
  }
  const row = await db.toolRun.create({
    data: {
      toolId: input.toolId,
      userId: input.userId,
      inputJson: JSON.stringify(input.inputs),
    },
  });
  return toRunDto(row);
}

export async function finishToolRun(
  runId: string,
  status: "SUCCEEDED" | "FAILED",
  output?: Record<string, unknown> | null,
): Promise<ToolRunDto> {
  const existing = await db.toolRun.findUnique({ where: { id: runId } });
  if (!existing) {
    throw new ApiError("NOT_FOUND", 404, `Unknown tool run id: ${runId}`);
  }
  if (existing.status !== "RUNNING") {
    throw new ApiError("CONFLICT", 409, `Tool run already finished with status ${existing.status}.`);
  }
  const row = await db.toolRun.update({
    where: { id: runId },
    data: { status, outputJson: output ? JSON.stringify(output) : null },
  });
  return toRunDto(row);
}

export async function listUserToolRuns(
  userId: string,
  options?: { toolId?: string; limit?: number },
): Promise<ToolRunDto[]> {
  const rows = await db.toolRun.findMany({
    where: { userId, ...(options?.toolId ? { toolId: options.toolId } : {}) },
    orderBy: { id: "desc" },
    take: Math.min(Math.max(options?.limit ?? 20, 1), 100),
  });
  return rows.map(toRunDto);
}
