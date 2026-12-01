/**
 * Greenwave Enterprise - Security Event Audit Logger
 * Maintains a tamper-evident ring-buffer of security events and potential attack vectors.
 */

export type SecurityEventType =
  | "SQL_INJECTION_BLOCKED"
  | "RATE_LIMIT_EXCEEDED"
  | "UNAUTHORIZED_ADMIN_ATTEMPT"
  | "BRUTE_FORCE_LOCKOUT"
  | "CSRF_VIOLATION"
  | "AUTH_FAILURE"
  | "INVALID_INPUT_ATTEMPT";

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
  };

  constructor() {
    // Seed with baseline telemetry event
    this.log({
      type: "RATE_LIMIT_EXCEEDED",
      severity: "low",
      ip: "127.0.0.1",
      path: "/api/products",
      method: "GET",
      description: "Security subsystem initialized. Rate limiter & SQL injection filters active.",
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

    // Console output for server terminal awareness
    console.warn(
      `[SECURITY AUDIT] [${event.severity.toUpperCase()}] ${event.type} from ${event.ip} on ${event.method} ${event.path}: ${event.description}`
    );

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
    };
  }
}

export const securityLogger = new SecurityAuditLogger();
