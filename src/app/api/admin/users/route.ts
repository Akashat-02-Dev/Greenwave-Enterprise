import { NextRequest, NextResponse } from "next/server";
import { assertSafeIdentifier, SafeDatabaseError } from "@/lib/security/safeDb";
import { requireAuth } from "@/lib/security/authorize";
import {
  listPublicBuyers,
  updateBuyerApproval,
} from "@/lib/security/serverAuthStore";
import type { BuyerApprovalStatus } from "@/types/database";

const ALLOWED_APPROVAL_STATUSES = new Set<BuyerApprovalStatus>([
  "pending",
  "approved",
  "rejected",
  "suspended",
]);

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    allowedRoles: ["admin", "super_admin", "operations_manager"],
    tier: "admin",
  });
  if (!auth.ok) return auth.response;

  return NextResponse.json(
    { success: true, buyers: listPublicBuyers() },
    { status: 200, headers: { ...auth.rateHeaders, "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAuth(request, {
    allowedRoles: ["admin", "super_admin", "operations_manager"],
    tier: "admin",
  });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const userId = assertSafeIdentifier(body?.userId, "userId");
    const status = body?.status as BuyerApprovalStatus;

    if (!ALLOWED_APPROVAL_STATUSES.has(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid approval status supplied." },
        { status: 400, headers: auth.rateHeaders }
      );
    }

    const updated = updateBuyerApproval(userId, status);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Buyer account not found." },
        { status: 404, headers: auth.rateHeaders }
      );
    }

    return NextResponse.json(
      { success: true, buyer: updated },
      { status: 200, headers: { ...auth.rateHeaders, "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof SafeDatabaseError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400, headers: auth.rateHeaders }
      );
    }
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: auth.rateHeaders }
    );
  }
}
