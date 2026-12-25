import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorToResponse } from "@/core/auth/errors";
import { requireAuth } from "@/core/permissions/guards";
import { evaluateProductAccess } from "@/core/db/access";
import {
  createPayment,
  createSubscription,
  listUserPayments,
  listUserSubscriptionsWithProduct,
} from "@/core/db/billing";
import { recordAudit } from "@/core/db/audit";
import { getCmrpPricing, loadCmrpContent } from "@/domains/certifications/cmrp-content";

export const dynamic = "force-dynamic";

const subscriptionRequestSchema = z.object({
  productSlug: z.literal("CERTIFICATIONS").optional(),
  method: z.string().trim().min(2).max(40),
  reference: z.string().trim().min(1).max(120).optional(),
  proofUrl: z.url().max(500).optional(),
});

/**
 * GET /api/v1/billing/subscriptions — the caller's own subscriptions and
 * payments (manual verification workflow state, no other users' data).
 */
export async function GET(request: Request) {
  try {
    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;
    const [subscriptions, payments] = await Promise.all([
      listUserSubscriptionsWithProduct(guard.session.sub),
      listUserPayments(guard.session.sub),
    ]);
    return NextResponse.json({ subscriptions, payments }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * POST /api/v1/billing/subscriptions — creates a PENDING subscription +
 * payment request for CERTIFICATIONS (Constitution §9: no fake auto-paid
 * mock; access is granted only after SUPER_ADMIN verification).
 */
export async function POST(request: Request) {
  try {
    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;
    const userId = guard.session.sub;

    const body = await request.json().catch(() => null);
    const input = subscriptionRequestSchema.parse(body ?? {});

    const pricing = getCmrpPricing();
    const method = pricing.paymentMethods.find((entry) => entry.id === input.method);
    if (!method) {
      throw new ApiError("INVALID_INPUT", 400, "Unknown payment method for this product.");
    }

    const decision = await evaluateProductAccess(userId, guard.session.role, "CERTIFICATIONS");
    if (decision.hasAccess) {
      throw new ApiError("CONFLICT", 409, "You already have active access to CERTIFICATIONS.");
    }

    const endsAt = new Date(Date.now() + pricing.subscriptionDays * 24 * 60 * 60 * 1000);
    const subscription = await createSubscription({
      userId,
      productSlug: "CERTIFICATIONS",
      endsAt,
    });
    const payment = await createPayment({
      userId,
      subscriptionId: subscription.id,
      amountCents: pricing.amountCents,
      currency: pricing.currency,
      method: method.id,
      reference: input.reference ?? null,
      proofUrl: input.proofUrl ?? null,
    });
    await recordAudit({
      actorId: userId,
      actorEmail: guard.session.email,
      action: "PAYMENT_REQUESTED",
      entityType: "Payment",
      entityId: payment.id,
      metadata: {
        productSlug: "CERTIFICATIONS",
        amountCents: payment.amountCents,
        currency: payment.currency,
        method: method.id,
        subscriptionId: subscription.id,
      },
    });

    // Content-based payment instructions (canonical manifest, no invented data).
    const instructions = loadCmrpContent().manifest.pricing.paymentMethods.find(
      (entry) => entry.id === method.id,
    );

    return NextResponse.json(
      { subscription, payment, instructions: instructions ?? null },
      { status: 201 },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
