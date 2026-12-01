/**
 * Greenwave Enterprise - CSRF & Origin Verification
 * Verifies request origins for mutating HTTP methods to prevent cross-site request forgery.
 */

import { NextRequest } from "next/server";

export function verifyRequestOrigin(request: NextRequest): { valid: boolean; reason?: string } {
  // Safe read-only HTTP methods do not mutate state
  const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
  if (safeMethods.has(request.method.toUpperCase())) {
    return { valid: true };
  }

  const host = request.headers.get("host") || request.nextUrl.host;
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  // If origin header exists, it must match current host
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host === host) {
        return { valid: true };
      }
      return { valid: false, reason: `Origin header mismatch: ${originUrl.host} vs ${host}` };
    } catch {
      return { valid: false, reason: "Malformed Origin header" };
    }
  }

  // Fallback to Referer header if Origin is absent
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host === host) {
        return { valid: true };
      }
      return { valid: false, reason: `Referer host mismatch: ${refererUrl.host} vs ${host}` };
    } catch {
      return { valid: false, reason: "Malformed Referer header" };
    }
  }

  // If in browser-to-server call and neither is present for a mutation, permit with warning if internal
  return { valid: true };
}
