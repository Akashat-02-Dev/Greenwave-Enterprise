import { NextRequest, NextResponse } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { securityLogger } from "@/lib/security/auditLogger";
import { requireAuth } from "@/lib/security/authorize";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    allowedRoles: ["admin", "super_admin"],
    tier: "admin",
  });
  if (!auth.ok) return auth.response;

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
          distributedBackend: Boolean(
            process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
          ),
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
          rlsEnforcedTables: [
            "profiles",
            "companies",
            "company_members",
            "categories",
            "materials",
            "products",
            "bulk_pricing_tiers",
            "orders",
            "order_items",
            "security_events",
            "audit_events",
            "storage.objects",
          ],
        },
      },
      metrics,
      recentEvents,
    },
    {
      status: 200,
      headers: {
        ...auth.rateHeaders,
        "Cache-Control": "no-store",
      },
    }
  );
}
