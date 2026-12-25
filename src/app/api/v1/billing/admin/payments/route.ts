import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { listPaymentsForAdmin } from "@/core/db/billing";
import type { PaymentStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const PAYMENT_STATUSES: readonly PaymentStatus[] = ["PENDING", "VERIFIED", "REJECTED", "EXPIRED"];

/**
 * GET /api/v1/billing/admin/payments — SUPER_ADMIN payment review feed,
 * optionally filtered by status (defaults to all statuses, newest first).
 */
export async function GET(request: Request) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    let status: PaymentStatus | undefined;
    if (statusParam) {
      const upper = statusParam.toUpperCase();
      if (!PAYMENT_STATUSES.includes(upper as PaymentStatus)) {
        return NextResponse.json(
          { error: { code: "INVALID_INPUT", message: `Unknown payment status: ${statusParam}` } },
          { status: 400 },
        );
      }
      status = upper as PaymentStatus;
    }

    const payments = await listPaymentsForAdmin({ status, limit: 100 });
    return NextResponse.json({ payments, statuses: PAYMENT_STATUSES }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
