import { NextRequest, NextResponse } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { containsSqlInjection } from "@/lib/security/sanitizer";
import { bruteForceProtector } from "@/lib/security/bruteForceProtection";
import { securityLogger } from "@/lib/security/auditLogger";
import {
  ADMIN_GATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createSessionToken,
  getCookieSecurityOptions,
  isAdminIpAllowed,
  isValidAdminPortalKey,
  timingSafeEqualStrings,
  verifyAdminGateToken,
} from "@/lib/security/session";
import { isSupabaseConfigured } from "@/lib/security/serverAuthStore";
import { createClient } from "@/lib/supabase/server";
import { MOCK_ADMIN_PROFILE } from "@/lib/mockData";
import type { Profile } from "@/types/database";

export async function POST(request: NextRequest) {
  const ip = rateLimiter.getClientIp(request);

  // 1. Hide admin authentication endpoint completely unless gate cookie or portal key is valid
  const gateToken = request.cookies.get(ADMIN_GATE_COOKIE_NAME)?.value;
  const headerPortalKey = request.headers.get("x-admin-portal-key");
  const hasValidGate =
    isAdminIpAllowed(ip) &&
    ((await verifyAdminGateToken(gateToken)) ||
      (await isValidAdminPortalKey(headerPortalKey)));

  if (!hasValidGate) {
    securityLogger.log({
      type: "UNAUTHORIZED_ADMIN_ATTEMPT",
      severity: "high",
      ip,
      path: "/api/auth/admin-login",
      method: "POST",
      description: "Blocked direct public attempt to call admin authentication endpoint without portal gate.",
    });
    return new NextResponse(null, { status: 404 });
  }

  // 2. Rate limiting (auth tier)
  const rateResult = rateLimiter.check(request, "auth");
  const rateHeaders = rateLimiter.getHeaders(rateResult);
  if (!rateResult.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many authentication attempts. Try again later." },
      { status: 429, headers: rateHeaders }
    );
  }

  // 3. CSRF verification
  const csrf = verifyRequestOrigin(request);
  if (!csrf.valid) {
    securityLogger.log({
      type: "CSRF_VIOLATION",
      severity: "high",
      ip,
      path: "/api/auth/admin-login",
      method: "POST",
      description: `Blocked cross-origin admin login: ${csrf.reason}`,
    });
    return NextResponse.json(
      { success: false, error: "Security Exception: Cross-site request rejected." },
      { status: 403, headers: rateHeaders }
    );
  }

  let body: { email?: unknown; password?: unknown; securityPin?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: rateHeaders }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password.trim() : "";
  const securityPin = typeof body.securityPin === "string" ? body.securityPin.trim() : "";

  if (!email || !password) {
    return NextResponse.json(
      { success: false, error: "Staff email and passphrase are required." },
      { status: 400, headers: rateHeaders }
    );
  }

  // 4. SQL injection check
  if (
    containsSqlInjection(email) ||
    containsSqlInjection(password) ||
    (securityPin && containsSqlInjection(securityPin))
  ) {
    securityLogger.log({
      type: "SQL_INJECTION_BLOCKED",
      severity: "critical",
      ip,
      path: "/api/auth/admin-login",
      method: "POST",
      description: `Blocked SQL injection in admin login: ${email.slice(0, 30)}`,
    });
    return NextResponse.json(
      {
        success: false,
        error: "Security Alert: Malicious syntax detected in staff credentials.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  // 5. Brute force lockout check
  const lockKey = `admin:${ip}:${email}`;
  const lockStatus = bruteForceProtector.isLockedOut(lockKey);
  if (lockStatus.locked) {
    securityLogger.log({
      type: "BRUTE_FORCE_LOCKOUT",
      severity: "high",
      ip,
      path: "/api/auth/admin-login",
      method: "POST",
      description: `Admin gateway locked for ${email}. Remaining: ${lockStatus.remainingSeconds}s`,
    });
    return NextResponse.json(
      {
        success: false,
        error: `Administrative gateway locked due to repeated failed authentications. Try again in ${lockStatus.remainingSeconds} seconds.`,
      },
      { status: 429, headers: rateHeaders }
    );
  }

  // 6. Verify hardware/2FA security PIN if configured on server
  const configuredPin = process.env.ADMIN_SECURITY_PIN?.trim();
  if (configuredPin && !configuredPin.startsWith("replace-with-")) {
    if (!securityPin || !(await timingSafeEqualStrings(securityPin, configuredPin))) {
      const attempt = bruteForceProtector.recordFailedAttempt(lockKey);
      securityLogger.log({
        type: "AUTH_FAILURE",
        severity: "high",
        ip,
        path: "/api/auth/admin-login",
        method: "POST",
        description: `Invalid 2FA security PIN for admin login ${email}`,
      });
      return NextResponse.json(
        {
          success: false,
          error: attempt.locked
            ? `Administrative gateway locked. Retry in ${attempt.remainingSeconds}s.`
            : `Authentication failed. (${attempt.attemptsRemaining} attempts left)`,
        },
        { status: 401, headers: rateHeaders }
      );
    }
  }

  let adminProfile: Profile | null = null;

  // 7. Check Supabase Auth + RLS profile role if Supabase is configured
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (!error && data.user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("id, role, approval_status, company_name, contact_name, abn, created_at")
          .eq("id", data.user.id)
          .single();

        if (profileData && profileData.role === "admin") {
          adminProfile = profileData as Profile;
        } else {
          await supabase.auth.signOut();
        }
      }
    } catch {
      // Fallback to env admin credentials below if Supabase unreachable
    }
  }

  // 8. Check server-only configured admin credentials
  if (!adminProfile) {
    const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const configuredPassword = process.env.ADMIN_PASSWORD?.trim();

    if (
      !configuredEmail ||
      !configuredPassword ||
      configuredPassword.startsWith("replace-with-")
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Administrative authentication is not configured on this server.",
        },
        { status: 503, headers: rateHeaders }
      );
    }

    const emailMatch = await timingSafeEqualStrings(email, configuredEmail);
    const passwordMatch = await timingSafeEqualStrings(password, configuredPassword);

    if (!emailMatch || !passwordMatch) {
      const attempt = bruteForceProtector.recordFailedAttempt(lockKey);
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "high",
        ip,
        path: "/api/auth/admin-login",
        method: "POST",
        description: `Failed admin authentication attempt for ${email}`,
      });
      return NextResponse.json(
        {
          success: false,
          error: attempt.locked
            ? `Administrative gateway locked. Retry in ${attempt.remainingSeconds}s.`
            : `Authentication failed: Invalid administrator credentials. (${attempt.attemptsRemaining} attempts left)`,
        },
        { status: 401, headers: rateHeaders }
      );
    }

    adminProfile = { ...MOCK_ADMIN_PROFILE };
  }

  bruteForceProtector.recordSuccessfulAttempt(lockKey);
  const sessionToken = await createSessionToken(adminProfile, email);

  const response = NextResponse.json(
    {
      success: true,
      profile: adminProfile,
    },
    { status: 200, headers: { ...rateHeaders, "Cache-Control": "no-store" } }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    sessionToken,
    getCookieSecurityOptions(60 * 60 * 8) // 8-hour admin session
  );
  // Clear gate cookie once authenticated and clear any legacy unsigned cookies
  response.cookies.delete(ADMIN_GATE_COOKIE_NAME);
  response.cookies.delete("greenwave_role");
  response.cookies.delete("greenwave_user_id");

  return response;
}

