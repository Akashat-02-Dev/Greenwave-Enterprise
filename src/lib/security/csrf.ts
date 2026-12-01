/**
 * Greenwave Enterprise - CSRF & Origin Verification
 * Verifies request origins for mutating HTTP methods to prevent cross-site request forgery.
 * Supports reverse-proxy host resolution (e.g., Hostinger) while preventing host spoofing.
 */

import type { NextRequest } from "next/server";

function getAllowedHosts(request: NextRequest): Set<string> {
  const allowed = new Set<string>();
  const host = request.headers.get("host");
  if (host) allowed.add(host.toLowerCase());

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  if (forwardedHost) allowed.add(forwardedHost.toLowerCase());

  if (request.nextUrl?.host) {
    allowed.add(request.nextUrl.host.toLowerCase());
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      allowed.add(new URL(appUrl).host.toLowerCase());
    } catch {
      // Ignore invalid env URL
    }
  }

  return allowed;
}

export function verifyRequestOrigin(request: NextRequest): { valid: boolean; reason?: string } {
  // Safe read-only HTTP methods do not mutate state
  const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
  if (safeMethods.has(request.method.toUpperCase())) {
    return { valid: true };
  }

  const allowedHosts = getAllowedHosts(request);
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const fetchSite = request.headers.get("sec-fetch-site");

  // Check Fetch Metadata header if provided
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return { valid: false, reason: `Disallowed Sec-Fetch-Site: ${fetchSite}` };
  }

  // If origin header exists, it must match an allowed host
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (allowedHosts.has(originUrl.host.toLowerCase())) {
        return { valid: true };
      }
      return { valid: false, reason: `Origin header mismatch: ${originUrl.host}` };
    } catch {
      return { valid: false, reason: "Malformed Origin header" };
    }
  }

  // Fallback to Referer header if Origin is absent
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (allowedHosts.has(refererUrl.host.toLowerCase())) {
        return { valid: true };
      }
      return { valid: false, reason: `Referer host mismatch: ${refererUrl.host}` };
    } catch {
      return { valid: false, reason: "Malformed Referer header" };
    }
  }

  if (fetchSite === "same-origin") {
    return { valid: true };
  }

  return { valid: false, reason: "Missing Origin/Referer verification headers on mutating request" };
}
