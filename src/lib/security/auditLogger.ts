/**
 * Greenwave Enterprise - Persistent Security Event Audit Logger
 * Maintains an in-memory ring-buffer for real-time telemetry and persists
 * server-side security events to Supabase (`public.security_events`) when configured.
 */

export type SecurityEventType =
  | "SQL_INJECTION_BLOCKED"
  | "RATE_LIMIT_EXCEEDED"
  | "UNAUTHORIZED_ADMIN_ATTEMPT"
  | "BRUTE_FORCE_LOCKOUT"
  | "CSRF_VIOLATION"
  | "AUTH_FAILURE"
  | "INVALID_INPUT_ATTEMPT"
  | "ORDER_CREATED";

export type ThreatSeverity = "low" | "medium" | "high" | "critical";

export interface SecurityEvent {
  id: string;
  timestamp: string;
  type: SecurityEventType;
  severity: ThreatSeverity;
  ip: string;
  path: string;
  method: string;
  description: string;
  details?: Record<string, unknown>;
}

class SecurityAuditLogger {
  private events: SecurityEvent[] = [];
  private readonly MAX_EVENTS = 150;
  private metrics = {
    totalBlockedSqlInjections: 0,
    totalRateLimitHits: 0,
    totalAuthFailures: 0,
    totalLockouts: 0,
    persistedToDatabase: 0,
  };

  constructor() {
    this.events.push({
      id: "sec-init",
      timestamp: new Date().toISOString(),
      type: "RATE_LIMIT_EXCEEDED",
      severity: "low",
      ip: "127.0.0.1",
      path: "/api/products",
      method: "GET",
      description: "Security subsystem initialized. Rate limiter & SQL injection filters active.",
    });
  }

  private persistToSupabaseAsync(event: SecurityEvent): void {
    // Never run database persistence from browser bundles
    if (typeof window !== "undefined") return;

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (
      !url ||
      !serviceRoleKey ||
      url.includes("your-supabase-project-id") ||
      url.includes("demo-greenwave.supabase.co") ||
      serviceRoleKey.includes("your-supabase-service-role-key")
    ) {
      return;
    }

    // Fire-and-forget persistent insert into public.security_events (server-side only)
    void fetch(`${url.replace(/\/+$/, "")}/rest/v1/security_events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        event_type: event.type,
        severity: event.severity,
        client_ip: event.ip,
        request_path: event.path,
        http_method: event.method,
        description: event.description,
        metadata: event.details || {},
        created_at: event.timestamp,
      }),
    })
      .then((res) => {
        if (res.ok) {
          this.metrics.persistedToDatabase++;
        }
      })
      .catch(() => {
        // Non-blocking: ring-buffer and structured stdout logging remain active
      });
  }

  public log(params: {
    type: SecurityEventType;
    severity: ThreatSeverity;
    ip: string;
    path: string;
    method: string;
    description: string;
    details?: Record<string, unknown>;
  }): SecurityEvent {
    const id = "sec-" + Math.random().toString(36).substring(2, 10);
    const event: SecurityEvent = {
      id,
      timestamp: new Date().toISOString(),
      ...params,
    };

    // Keep ring buffer within maximum size
    this.events.unshift(event);
    if (this.events.length > this.MAX_EVENTS) {
      this.events.pop();
    }

    // Update telemetry metrics
    if (params.type === "SQL_INJECTION_BLOCKED") this.metrics.totalBlockedSqlInjections++;
    if (params.type === "RATE_LIMIT_EXCEEDED") this.metrics.totalRateLimitHits++;
    if (params.type === "AUTH_FAILURE") this.metrics.totalAuthFailures++;
    if (params.type === "BRUTE_FORCE_LOCKOUT") this.metrics.totalLockouts++;

    // Persist server-side events to database if configured
    this.persistToSupabaseAsync(event);

    // Structured log output for server log aggregation
    if (typeof window === "undefined") {
      console.warn(
        `[SECURITY AUDIT] [${event.severity.toUpperCase()}] ${event.type} from ${event.ip} on ${event.method} ${event.path}: ${event.description}`
      );
    }

    return event;
  }

  public getRecentEvents(limit: number = 50): SecurityEvent[] {
    return this.events.slice(0, limit);
  }

  public getMetrics() {
    return {
      ...this.metrics,
      totalTrackedEvents: this.events.length,
      lastEventTimestamp: this.events[0]?.timestamp || null,
      persistentSinkConfigured:
        typeof window === "undefined" &&
        Boolean(
          process.env.NEXT_PUBLIC_SUPABASE_URL &&
            process.env.SUPABASE_SERVICE_ROLE_KEY &&
            !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
        ),
    };
  }
}

export const securityLogger = new SecurityAuditLogger();
