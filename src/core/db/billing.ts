import type { PaymentStatus } from "@prisma/client";
import { ApiError } from "@/core/auth/errors";
import { grantProductAccess } from "./access";
import { recordAudit } from "./audit";
import { db } from "./client";
import type { CanonicalProductSlug } from "./products";

/**
 * Canonical billing DAL. Payments follow the honest manual-verification
 * workflow (Constitution §9 — no fake production payment mock): records are
 * created as PENDING and only transition through explicit verification.
 * Verifying a payment grants ProductAccess with source PAYMENT_VERIFIED.
 */

export interface SubscriptionDto {
  id: string;
  userId: string;
  productId: string;
  status: "ACTIVE" | "CANCELLED" | "EXPIRED";
  startsAt: Date;
  endsAt: Date | null;
}

export interface PaymentDto {
  id: string;
  userId: string;
  subscriptionId: string | null;
  amountCents: number;
  currency: string;
  method: string | null;
  reference: string | null;
  proofUrl: string | null;
  status: PaymentStatus;
  verifiedById: string | null;
  verifiedAt: Date | null;
  rejectionReason: string | null;
  createdAt: Date;
}

function toPaymentDto(row: {
  id: string;
  userId: string;
  subscriptionId: string | null;
  amountCents: number;
  currency: string;
  method: string | null;
  reference: string | null;
  proofUrl: string | null;
  status: PaymentStatus;
  verifiedById: string | null;
  verifiedAt: Date | null;
  rejectionReason: string | null;
  createdAt: Date;
}): PaymentDto {
  return {
    id: row.id,
    userId: row.userId,
    subscriptionId: row.subscriptionId,
    amountCents: row.amountCents,
    currency: row.currency,
    method: row.method,
    reference: row.reference,
    proofUrl: row.proofUrl,
    status: row.status,
    verifiedById: row.verifiedById,
    verifiedAt: row.verifiedAt,
    rejectionReason: row.rejectionReason,
    createdAt: row.createdAt,
  };
}

export async function createSubscription(input: {
  userId: string;
  productSlug: CanonicalProductSlug;
  endsAt?: Date | null;
}): Promise<SubscriptionDto> {
  const product = await db.product.findUnique({ where: { slug: input.productSlug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${input.productSlug}`);
  }
  const row = await db.subscription.create({
    data: {
      userId: input.userId,
      productId: product.id,
      endsAt: input.endsAt ?? null,
    },
  });
  return row;
}

export async function createPayment(input: {
  userId: string;
  subscriptionId?: string | null;
  amountCents: number;
  currency?: string;
  method?: string | null;
  reference?: string | null;
  proofUrl?: string | null;
}): Promise<PaymentDto> {
  if (!Number.isInteger(input.amountCents) || input.amountCents <= 0) {
    throw new ApiError("INVALID_INPUT", 400, "amountCents must be a positive integer.");
  }
  const row = await db.payment.create({
    data: {
      userId: input.userId,
      subscriptionId: input.subscriptionId ?? null,
      amountCents: input.amountCents,
      currency: input.currency ?? "EGP",
      method: input.method ?? null,
      reference: input.reference ?? null,
      proofUrl: input.proofUrl ?? null,
      status: "PENDING",
    },
  });
  return toPaymentDto(row);
}

export interface PaymentReviewer {
  id: string;
  email: string | null;
}

export type PaymentVerificationDecision = "VERIFIED" | "REJECTED";

export async function verifyPayment(
  paymentId: string,
  decision: PaymentVerificationDecision,
  reviewer: PaymentReviewer,
  options?: { rejectionReason?: string },
): Promise<PaymentDto> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment) {
    throw new ApiError("NOT_FOUND", 404, `Unknown payment id: ${paymentId}`);
  }
  if (payment.status !== "PENDING") {
    throw new ApiError(
      "CONFLICT",
      409,
      `Payment is already resolved with status ${payment.status}; only PENDING payments can be verified.`,
    );
  }

  const row = await db.payment.update({
    where: { id: paymentId },
    data: {
      status: decision,
      verifiedById: reviewer.id,
      verifiedAt: new Date(),
      rejectionReason: decision === "REJECTED" ? options?.rejectionReason ?? "REJECTED_BY_ADMIN" : null,
    },
  });

  await recordAudit({
    actorId: reviewer.id,
    actorEmail: reviewer.email,
    action: decision === "VERIFIED" ? "PAYMENT_VERIFIED" : "PAYMENT_REJECTED",
    entityType: "Payment",
    entityId: paymentId,
    metadata: {
      userId: payment.userId,
      amountCents: payment.amountCents,
      currency: payment.currency,
      reason: decision === "REJECTED" ? row.rejectionReason : null,
    },
  });

  if (decision === "VERIFIED") {
    const subscription = payment.subscriptionId
      ? await db.subscription.findUnique({ where: { id: payment.subscriptionId } })
      : null;
    const product = subscription
      ? await db.product.findUnique({ where: { id: subscription.productId } })
      : null;
    if (product) {
      await grantProductAccess(payment.userId, product.slug, {
        source: "PAYMENT_VERIFIED",
        expiresAt: subscription?.endsAt ?? null,
        actor: { id: reviewer.id, email: reviewer.email },
      });
    }
  }

  return toPaymentDto(row);
}

export async function markPaymentExpired(paymentId: string): Promise<PaymentDto> {
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  if (!payment) {
    throw new ApiError("NOT_FOUND", 404, `Unknown payment id: ${paymentId}`);
  }
  if (payment.status !== "PENDING") {
    throw new ApiError(
      "CONFLICT",
      409,
      `Payment is already resolved with status ${payment.status}; only PENDING payments can expire.`,
    );
  }
  const row = await db.payment.update({ where: { id: paymentId }, data: { status: "EXPIRED" } });
  return toPaymentDto(row);
}

export async function listUserPayments(userId: string): Promise<PaymentDto[]> {
  const rows = await db.payment.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return rows.map(toPaymentDto);
}

export async function listPaymentsByStatus(
  status: PaymentStatus,
  limit?: number,
): Promise<PaymentDto[]> {
  const rows = await db.payment.findMany({
    where: { status },
    orderBy: { createdAt: "asc" },
    take: Math.min(Math.max(limit ?? 50, 1), 200),
  });
  return rows.map(toPaymentDto);
}
