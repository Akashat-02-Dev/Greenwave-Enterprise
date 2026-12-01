import { NextRequest, NextResponse } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { containsSqlInjection } from "@/lib/security/sanitizer";
import { bruteForceProtector } from "@/lib/security/bruteForceProtection";
import { securityLogger } from "@/lib/security/auditLogger";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  getCookieSecurityOptions,
} from "@/lib/security/session";
import {
  findBuyerByEmail,
  isSupabaseConfigured,
  verifyPasswordHash,
} from "@/lib/security/serverAuthStore";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function POST(request: NextRequest) {
  const ip = rateLimiter.getClientIp(request);

  // 1. Rate limiting (auth tier)
  const rateResult = rateLimiter.check(request, "auth");
  const rateHeaders = rateLimiter.getHeaders(rateResult);
  if (!rateResult.allowed) {
    securityLogger.log({
      type: "RATE_LIMIT_EXCEEDED",
      severity: "medium",
      ip,
      path: "/api/auth/login",
      method: "POST",
      description: `Auth rate limit exceeded from ${ip}`,
    });
    return NextResponse.json(
      { success: false, error: "Too many authentication requests. Please try again shortly." },
      { status: 429, headers: rateHeaders }
    );
  }

  // 2. CSRF Origin verification
  const csrf = verifyRequestOrigin(request);
  if (!csrf.valid) {
    securityLogger.log({
      type: "CSRF_VIOLATION",
      severity: "high",
      ip,
      path: "/api/auth/login",
      method: "POST",
      description: `Blocked cross-origin buyer login: ${csrf.reason}`,
    });
    return NextResponse.json(
      { success: false, error: "Security Exception: Cross-site request rejected." },
      { status: 403, headers: rateHeaders }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON request body." },
      { status: 400, headers: rateHeaders }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password.trim() : "";

  if (!email || !password) {
    return NextResponse.json(
      { success: false, error: "Corporate email and password are required." },
      { status: 400, headers: rateHeaders }
    );
  }

  // 3. SQL injection inspection
  if (containsSqlInjection(email) || containsSqlInjection(password)) {
    securityLogger.log({
      type: "SQL_INJECTION_BLOCKED",
      severity: "critical",
      ip,
      path: "/api/auth/login",
      method: "POST",
      description: `Blocked SQL injection in buyer login: ${email.slice(0, 30)}`,
    });
    return NextResponse.json(
      {
        success: false,
        error: "Security Exception: Malicious syntax detected in authentication credentials.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  // 4. Brute force lockout check
  const lockKey = `buyer:${ip}:${email}`;
  const lockStatus = bruteForceProtector.isLockedOut(lockKey);
  if (lockStatus.locked) {
    securityLogger.log({
      type: "BRUTE_FORCE_LOCKOUT",
      severity: "high",
      ip,
      path: "/api/auth/login",
      method: "POST",
      description: `Locked buyer login attempt for ${email}. Remaining: ${lockStatus.remainingSeconds}s`,
    });
    return NextResponse.json(
      {
        success: false,
        error: `Account temporarily locked due to repeated failed attempts. Retry in ${lockStatus.remainingSeconds} seconds.`,
      },
      { status: 429, headers: rateHeaders }
    );
  }

  let authenticatedProfile: Profile | null = null;

  // 5. Authenticate against Supabase Auth (with RLS) if configured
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

        if (profileData) {
          if (profileData.role !== "buyer") {
            // Do not allow admin login via public buyer portal or reveal admin portal path
            await supabase.auth.signOut();
            bruteForceProtector.recordFailedAttempt(lockKey);
            return NextResponse.json(
              { success: false, error: "Invalid corporate email or password." },
              { status: 401, headers: rateHeaders }
            );
          }
          authenticatedProfile = profileData as Profile;
        }
      }
    } catch {
      // Fall through to local server store if Supabase unreachable
    }
  }

  // 6. Fallback to server-only scrypt buyer store
  if (!authenticatedProfile) {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (adminEmail && email === adminEmail) {
      // Never reveal that this is an admin account or leak admin portal routes
      bruteForceProtector.recordFailedAttempt(lockKey);
      return NextResponse.json(
        { success: false, error: "Invalid corporate email or password." },
        { status: 401, headers: rateHeaders }
      );
    }

    const record = findBuyerByEmail(email);
    if (!record || !verifyPasswordHash(password, record.passwordHash)) {
      const attempt = bruteForceProtector.recordFailedAttempt(lockKey);
      securityLogger.log({
        type: "AUTH_FAILURE",
        severity: "medium",
        ip,
        path: "/api/auth/login",
        method: "POST",
        description: `Failed buyer login for ${email}. Attempts remaining: ${attempt.attemptsRemaining}`,
      });
      return NextResponse.json(
        {
          success: false,
          error: attempt.locked
            ? `Account locked due to consecutive failures. Please retry in ${attempt.remainingSeconds}s.`
            : `Invalid corporate email or password. (${attempt.attemptsRemaining} attempts remaining)`,
        },
        { status: 401, headers: rateHeaders }
      );
    }

    authenticatedProfile = record.profile;
  }

  bruteForceProtector.recordSuccessfulAttempt(lockKey);
  const sessionToken = await createSessionToken(authenticatedProfile, email);

  const response = NextResponse.json(
    {
      success: true,
      profile: authenticatedProfile,
    },
    { status: 200, headers: { ...rateHeaders, "Cache-Control": "no-store" } }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    sessionToken,
    getCookieSecurityOptions(60 * 60 * 24 * 7)
  );
  // Clear legacy unsigned client cookies if present
  response.cookies.delete("greenwave_role");
  response.cookies.delete("greenwave_user_id");

  return response;
}

