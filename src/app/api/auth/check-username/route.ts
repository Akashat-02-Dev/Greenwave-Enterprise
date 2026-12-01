import { NextRequest, NextResponse } from "next/server";
import { globalBloomFilter } from "@/lib/security/bloomFilter";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { containsSqlInjection } from "@/lib/security/sanitizer";
import { securityLogger } from "@/lib/security/auditLogger";
import { MOCK_BUYER_PROFILE, MOCK_PENDING_BUYER_PROFILE, MOCK_ADMIN_PROFILE } from "@/lib/mockData";
import { isUsernameTakenOnServer } from "@/lib/security/serverAuthStore";

export async function GET(request: NextRequest) {
  const ip = rateLimiter.getClientIp(request);

  // 1. Rate Limiting Check
  const rateLimitResult = rateLimiter.check(request, "auth");
  const rateLimitHeaders = rateLimiter.getHeaders(rateLimitResult);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many username validation requests. Rate limit exceeded.",
        retryAfter: rateLimitResult.retryAfter,
      },
      { status: 429, headers: rateLimitHeaders }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawUsername = searchParams.get("username") || "";

  // 2. SQL Injection & Illegal Pattern Detection
  if (containsSqlInjection(rawUsername)) {
    securityLogger.log({
      type: "SQL_INJECTION_BLOCKED",
      severity: "critical",
      ip,
      path: "/api/auth/check-username",
      method: "GET",
      description: `Blocked SQL injection in username check parameter: ${rawUsername.slice(0, 30)}`,
    });

    return NextResponse.json(
      {
        success: false,
        error: "Security Alert: Malicious SQL syntax or illegal characters detected in username.",
      },
      { status: 400, headers: rateLimitHeaders }
    );
  }

  const cleanUser = globalBloomFilter.normalize(rawUsername);

  // 3. Format Validation (3 to 30 chars, alphanumeric + underscores/dots/hyphens)
  if (!cleanUser || cleanUser.length < 3) {
    return NextResponse.json(
      {
        success: true,
        available: false,
        username: cleanUser,
        message: "Username must be at least 3 characters long.",
      },
      { status: 200, headers: rateLimitHeaders }
    );
  }

  if (cleanUser.length > 30) {
    return NextResponse.json(
      {
        success: true,
        available: false,
        username: cleanUser,
        message: "Username cannot exceed 30 characters.",
      },
      { status: 200, headers: rateLimitHeaders }
    );
  }

  if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
    return NextResponse.json(
      {
        success: true,
        available: false,
        username: cleanUser,
        message: "Username can only contain letters, numbers, underscores, dots, and hyphens.",
      },
      { status: 200, headers: rateLimitHeaders }
    );
  }

  // 4. Exact Lookup function against baseline seeded accounts and registered accounts
  const exactLookup = (user: string): boolean => {
    // Check baseline profiles
    const baselineHandles = [
      "sydney_eco",
      "melbourne_cater",
      "greenwave_admin",
      "admin",
      "root",
      "support",
      MOCK_BUYER_PROFILE.username?.toLowerCase(),
      MOCK_PENDING_BUYER_PROFILE.username?.toLowerCase(),
      MOCK_ADMIN_PROFILE.username?.toLowerCase(),
    ].filter(Boolean);

    return baselineHandles.includes(user) || isUsernameTakenOnServer(user);
  };

  // 5. Execute 2-stage Bloom Filter Search
  const result = globalBloomFilter.checkAvailability(cleanUser, exactLookup);

  return NextResponse.json(
    {
      success: true,
      ...result,
      telemetry: globalBloomFilter.getTelemetry(),
    },
    {
      status: 200,
      headers: rateLimitHeaders,
    }
  );
}
