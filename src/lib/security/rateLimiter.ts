/**
 * Greenwave Enterprise - Enterprise Rate Limiting Engine
 * Implements sliding-window token bucket algorithm with IP-based tracking,
 * RFC 6585 rate-limit headers, and automatic garbage collection.
 */

import type { NextRequest } from "next/server";

export interface RateLimitConfig {
  maxRequests: number; // Maximum allowed requests within window
  windowSeconds: number; // Time window in seconds
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: number; // Epoch timestamp in seconds
  retryAfter: number; // Seconds until next token availability
  ip: string;
}

interface ClientRecord {
  timestamps: number[]; // Array of epoch ms timestamps
  lastSeen: number;
}

// Pre-configured rate limit tiers
export const RATE_LIMIT_TIERS: Record<string, RateLimitConfig> = {
  // General API requests: 60 requests per minute
  api: { maxRequests: 60, windowSeconds: 60 },
  // Product catalog browsing & search: 45 requests per minute
  catalog: { maxRequests: 45, windowSeconds: 60 },
  // Sensitive auth actions (login/signup): 10 requests per minute to prevent brute force
  auth: { maxRequests: 10, windowSeconds: 60 },
  // Admin operations: 30 requests per minute
  admin: { maxRequests: 30, windowSeconds: 60 },
  // Aggressive strict tier for suspicious activity
  strict: { maxRequests: 5, windowSeconds: 60 },
};

class RateLimiter {
  private buckets: Map<string, Map<string, ClientRecord>> = new Map();
  private lastCleanup: number = Date.now();
  private readonly CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Initialize storage for each defined tier
    Object.keys(RATE_LIMIT_TIERS).forEach((tier) => {
      this.buckets.set(tier, new Map());
    });
  }

  /**
   * Resolves client IP address across standard proxies and edge environments
   */
  public getClientIp(request: NextRequest): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      const parts = forwarded.split(",");
      if (parts[0]) return parts[0].trim();
    }
    const realIp = request.headers.get("x-real-ip");
    if (realIp) return realIp.trim();

    const cfIp = request.headers.get("cf-connecting-ip");
    if (cfIp) return cfIp.trim();

    return "127.0.0.1";
  }

  /**
   * Evaluates request against rate limit tier using sliding-window algorithm
   */
  public check(
    request: NextRequest,
    tierName: keyof typeof RATE_LIMIT_TIERS = "api",
    customConfig?: RateLimitConfig
  ): RateLimitResult {
    this.periodicCleanup();

    const config = customConfig || RATE_LIMIT_TIERS[tierName] || RATE_LIMIT_TIERS.api;
    const ip = this.getClientIp(request);
    const now = Date.now();
    const windowMs = config.windowSeconds * 1000;

    // Bypass rate limiting strictly during static build prerendering
    if (
      process.env.NEXT_PHASE === "phase-production-build" ||
      process.env.NEXT_PHASE?.includes("build") ||
      process.env.NEXT_PRIVATE_BUILD_WORKER
    ) {
      return {
        allowed: true,
        limit: config.maxRequests,
        remaining: config.maxRequests,
        resetTime: Math.ceil((now + windowMs) / 1000),
        retryAfter: 0,
        ip,
      };
    }

    const windowStart = now - windowMs;

    let tierBucket = this.buckets.get(tierName);
    if (!tierBucket) {
      tierBucket = new Map();
      this.buckets.set(tierName, tierBucket);
    }

    let record = tierBucket.get(ip);
    if (!record) {
      record = { timestamps: [], lastSeen: now };
      tierBucket.set(ip, record);
    }

    // Filter out timestamps outside the sliding window
    record.timestamps = record.timestamps.filter((t) => t > windowStart);
    record.lastSeen = now;

    const currentCount = record.timestamps.length;
    const allowed = currentCount < config.maxRequests;

    if (allowed) {
      record.timestamps.push(now);
    }

    const remaining = Math.max(0, config.maxRequests - record.timestamps.length);
    const oldestTimestamp = record.timestamps[0] || now;
    const resetTime = Math.ceil((oldestTimestamp + windowMs) / 1000);
    const retryAfter = allowed ? 0 : Math.max(1, Math.ceil((oldestTimestamp + windowMs - now) / 1000));

    return {
      allowed,
      limit: config.maxRequests,
      remaining,
      resetTime,
      retryAfter,
      ip,
    };
  }

  /**
   * Distributed-ready rate limit check.
   * Uses Upstash Redis REST pipeline when UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN
   * are configured; falls back seamlessly to the local sliding-window limiter.
   */
  public async checkDistributed(
    request: NextRequest,
    tierName: keyof typeof RATE_LIMIT_TIERS = "api",
    customConfig?: RateLimitConfig
  ): Promise<RateLimitResult> {
    const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!redisUrl || !redisToken || redisUrl.startsWith("replace-with-")) {
      return this.check(request, tierName, customConfig);
    }

    const config = customConfig || RATE_LIMIT_TIERS[tierName] || RATE_LIMIT_TIERS.api;
    const ip = this.getClientIp(request);
    const nowSec = Math.floor(Date.now() / 1000);
    const bucketWindow = Math.floor(nowSec / config.windowSeconds);
    const key = `gw:rl:${String(tierName)}:${ip}:${bucketWindow}`;

    try {
      const res = await fetch(`${redisUrl.replace(/\/+$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${redisToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, config.windowSeconds, "NX"],
        ]),
      });

      if (!res.ok) {
        return this.check(request, tierName, customConfig);
      }

      const data = (await res.json()) as Array<{ result?: number }>;
      const count = Number(data?.[0]?.result ?? 1);
      const allowed = count <= config.maxRequests;
      const remaining = Math.max(0, config.maxRequests - count);
      const resetTime = (bucketWindow + 1) * config.windowSeconds;
      const retryAfter = allowed ? 0 : Math.max(1, resetTime - nowSec);

      return {
        allowed,
        limit: config.maxRequests,
        remaining,
        resetTime,
        retryAfter,
        ip,
      };
    } catch {
      return this.check(request, tierName, customConfig);
    }
  }

  /**
   * Generates standard RFC 6585 and rate-limiting headers for Next.js responses
   */
  public getHeaders(result: RateLimitResult): Record<string, string> {
    const headers: Record<string, string> = {
      "X-RateLimit-Limit": result.limit.toString(),
      "X-RateLimit-Remaining": result.remaining.toString(),
      "X-RateLimit-Reset": result.resetTime.toString(),
    };

    if (!result.allowed) {
      headers["Retry-After"] = result.retryAfter.toString();
    }

    return headers;
  }

  /**
   * Periodic eviction of stale IP records to prevent memory growth
   */
  private periodicCleanup() {
    const now = Date.now();
    if (now - this.lastCleanup < this.CLEANUP_INTERVAL_MS) return;

    this.lastCleanup = now;
    const staleThreshold = now - 15 * 60 * 1000; // 15 mins inactive

    this.buckets.forEach((tierBucket) => {
      tierBucket.forEach((record, ip) => {
        if (record.lastSeen < staleThreshold) {
          tierBucket.delete(ip);
        }
      });
    });
  }

  /**
   * Returns current rate limiting telemetry for admin dashboard
   */
  public getStats(): {
    trackedTiers: string[];
    activeTrackedClients: number;
    tiersStats: Record<string, { clientsCount: number; limit: number }>;
  } {
    let totalClients = 0;
    const tiersStats: Record<string, { clientsCount: number; limit: number }> = {};

    this.buckets.forEach((bucket, tier) => {
      const count = bucket.size;
      totalClients += count;
      tiersStats[tier] = {
        clientsCount: count,
        limit: RATE_LIMIT_TIERS[tier]?.maxRequests || 60,
      };
    });

    return {
      trackedTiers: Object.keys(RATE_LIMIT_TIERS),
      activeTrackedClients: totalClients,
      tiersStats,
    };
  }
}

// Global singleton instance
export const rateLimiter = new RateLimiter();
