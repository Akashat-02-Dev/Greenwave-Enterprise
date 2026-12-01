/**
 * Greenwave Enterprise - Server-Side API Authorization Guard
 * Enforces rate limiting, CSRF verification, signed HttpOnly session validation,
 * optional staff IP allowlisting, and fine-grained RBAC on every privileged route.
 */

import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/types/database";
import { rateLimiter, RATE_LIMIT_TIERS } from "./rateLimiter";
import { verifyRequestOrigin } from "./csrf";
import { securityLogger } from "./auditLogger";
import {
  SESSION_COOKIE_NAME,
  SessionPayload,
  isAdminIpAllowed,
  isStaffRole,
  verifySessionToken,
} from "./session";

if (typeof window !== "undefined") {
  throw new Error("Security Violation: authorize.ts must never be imported in client code.");
}

export type AuthGuardSuccess = {
  ok: true;
  session: SessionPayload;
  ip: string;
  rateHeaders: Record<string, string>;
};

export type AuthGuardFailure = {
  ok: false;
  response: NextResponse;
};

export type AuthGuardResult = AuthGuardSuccess | AuthGuardFailure;

export interface RequireAuthOptions {
  allowedRoles?: UserRole[];
  tier?: keyof typeof RATE_LIMIT_TIERS;
  requireApprovedAccount?: boolean;
  enforceCsrf?: boolean;
}

/**
 * Unified API route authorization guard.
 * Independently verifies identity, role permissions, IP allowlist (for staff),
 * CSRF origin (for mutations), and rate limits.
 */
export async function requireAuth(
  request: NextRequest,
  options: RequireAuthOptions = {}
): Promise<AuthGuardResult> {
  const {
    allowedRoles,
    tier = "api",
    requireApprovedAccount = false,
    enforceCsrf = true,
  } = options;

  const ip = rateLimiter.getClientIp(request);
  const path = request.nextUrl.pathname;
  const method = request.method;

  // 1. Distributed-ready rate limiting
  const rateResult = await rateLimiter.checkDistributed(request, tier);
  const rateHeaders = rateLimiter.getHeaders(rateResult);

  if (!rateResult.allowed) {
    securityLogger.log({
      type: "RATE_LIMIT_EXCEEDED",
      severity: "medium",
      ip,
      path,
      method,
      description: `Rate limit exceeded on ${path}. Retry after ${rateResult.retryAfter}s.`,
    });

    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: "Rate limit exceeded. Please wait before retrying.",
          retryAfter: rateResult.retryAfter,
        },
        { status: 429, headers: rateHeaders }
      ),
    };
  }

  // 2. CSRF protection for state-changing requests
  if (enforceCsrf) {
    const csrf = verifyRequestOrigin(request);
    if (!csrf.valid) {
      securityLogger.log({
        type: "CSRF_VIOLATION",
        severity: "high",
        ip,
        path,
        method,
        description: `Blocked cross-origin request on ${path}: ${csrf.reason}`,
      });
      return {
        ok: false,
        response: NextResponse.json(
          { success: false, error: "Security Exception: Cross-site request rejected." },
          { status: 403, headers: rateHeaders }
        ),
      };
    }
  }

  // 3. Verify HMAC-signed HttpOnly session cookie
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    securityLogger.log({
      type: "UNAUTHORIZED_ADMIN_ATTEMPT",
      severity: allowedRoles?.some((r) => isStaffRole(r)) ? "high" : "medium",
      ip,
      path,
      method,
      description: `Unauthenticated request blocked on protected endpoint ${path}.`,
    });
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401, headers: rateHeaders }
      ),
    };
  }

  // 4. Optional staff IP allowlist enforcement
  const targetsStaff = Boolean(allowedRoles?.some((r) => isStaffRole(r))) || isStaffRole(session.role);
  if (targetsStaff && !isAdminIpAllowed(ip)) {
    securityLogger.log({
      type: "UNAUTHORIZED_ADMIN_ATTEMPT",
      severity: "high",
      ip,
      path,
      method,
      description: `Blocked privileged API call from non-allowlisted IP ${ip}.`,
    });
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Access Denied." },
        { status: 403, headers: rateHeaders }
      ),
    };
  }

  // 5. Role-based access control check
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    securityLogger.log({
      type: "UNAUTHORIZED_ADMIN_ATTEMPT",
      severity: "high",
      ip,
      path,
      method,
      description: `Role "${session.role}" denied access to ${path} (requires: ${allowedRoles.join(", ")}).`,
    });
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "Access Denied: Insufficient role permissions." },
        { status: 403, headers: rateHeaders }
      ),
    };
  }

  // 6. Optional account approval enforcement (e.g., placing B2B orders)
  if (
    requireApprovedAccount &&
    session.profile.approval_status &&
    session.profile.approval_status !== "approved"
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: `Account status "${session.profile.approval_status}" is not approved for this transaction.`,
        },
        { status: 403, headers: rateHeaders }
      ),
    };
  }

  return {
    ok: true,
    session,
    ip,
    rateHeaders,
  };
}

