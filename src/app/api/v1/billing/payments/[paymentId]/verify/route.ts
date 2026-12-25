import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { markSubscriptionActive, verifyPayment } from "@/core/db/billing";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  decision: z.union([z.literal("VERIFIED"), z.literal("REJECTED")]),
  rejectionReason: z.string().trim().min(1).max(300).optional(),
});

type RouteContext = { params: Promise<{ paymentId: string }> };

/**
 * POST /api/v1/billing/payments/[paymentId]/verify — SUPER_ADMIN-only manual
 * verification (Constitution §9: payments are never auto-approved). VERIFIED
 * grants ProductAccess via the canonical billing DAL and activates the linked
 * subscription; REJECTED records the reason. Both paths are audited.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { paymentId } = await context.params;

    const body = await request.json().catch(() => null);
    const input = verifySchema.parse(body ?? {});
    if (input.decision === "REJECTED" && !input.rejectionReason) {
      return NextResponse.json(
        { error: { code: "INVALID_INPUT", message: "rejectionReason is required when rejecting a payment." } },
        { status: 400 },
      );
    }

    const reviewer = { id: guard.session.sub, email: guard.session.email };
    const payment = await verifyPayment(paymentId, input.decision, reviewer, {
      rejectionReason: input.rejectionReason,
    });

    if (input.decision === "VERIFIED" && payment.subscriptionId) {
      await markSubscriptionActive(payment.subscriptionId);
    }

    return NextResponse.json({ payment }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
