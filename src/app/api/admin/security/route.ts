import { NextRequest, NextResponse } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { securityLogger } from "@/lib/security/auditLogger";

export async function GET(request: NextRequest) {
  // 1. Authenticate that the caller is an authorized administrator
  const roleCookie = request.cookies.get("greenwave_role")?.value;
  if (roleCookie !== "admin") {
    securityLogger.log({
      type: "UNAUTHORIZED_ADMIN_ATTEMPT",
      severity: "high",
      ip: rateLimiter.getClientIp(request),
      path: "/api/admin/security",
      method: "GET",
      description: "Unauthorized attempt to access security telemetry API without admin role.",
    });

    return NextResponse.json(
      { success: false, error: "Access Denied: Administrator role required." },
      { status: 403 }
    );
  }

  // 2. Impose admin tier rate limiting
  const rateLimitResult = rateLimiter.check(request, "admin");
  const rateLimitHeaders = rateLimiter.getHeaders(rateLimitResult);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { success: false, error: "Admin API rate limit exceeded.", retryAfter: rateLimitResult.retryAfter },
      { status: 429, headers: rateLimitHeaders }
    );
  }

  // 3. Return comprehensive cybersecurity telemetry
  const rateLimitStats = rateLimiter.getStats();
  const metrics = securityLogger.getMetrics();
  const recentEvents = securityLogger.getRecentEvents(30);

  return NextResponse.json(
    {
      success: true,
      timestamp: new Date().toISOString(),
      firewall: {
        status: "ACTIVE",
        mode: "STRICT_PROTECTION",
        rateLimiter: {
          status: "ACTIVE",
          trackedTiers: rateLimitStats.trackedTiers,
          activeTrackedClients: rateLimitStats.activeTrackedClients,
          tiers: rateLimitStats.tiersStats,
          totalRateLimitHits: metrics.totalRateLimitHits,
        },
        sqlInjectionShield: {
          status: "ACTIVE",
          parameterizationEnforced: true,
          zeroRawSqlConcat: true,
          totalBlockedAttacks: metrics.totalBlockedSqlInjections,
        },
        bruteForceProtection: {
          status: "ACTIVE",
          maxAttempts: 5,
          lockoutDurationMinutes: 15,
          totalLockouts: metrics.totalLockouts,
        },
        rowLevelSecurity: {
          status: "ACTIVE",
          database: "Supabase PostgreSQL",
          rlsEnforcedTables: ["profiles", "products", "orders", "order_items", "storage.objects"],
        },
      },
      metrics,
      recentEvents,
    },
    {
      status: 200,
      headers: rateLimitHeaders,
    }
  );
}
