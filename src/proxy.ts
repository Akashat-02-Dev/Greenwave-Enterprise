import { NextResponse, type NextRequest } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { containsSqlInjection } from "@/lib/security/sanitizer";
import { securityLogger } from "@/lib/security/auditLogger";
import {
  ADMIN_GATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  createAdminGateToken,
  getCookieSecurityOptions,
  isAdminIpAllowed,
  isAdminRole,
  isValidAdminPortalKey,
  verifyAdminGateToken,
  verifySessionToken,
} from "@/lib/security/session";

/**
 * Reconstructs the public-facing URL behind reverse proxies (e.g., Hostinger)
 * so redirects preserve HTTPS and the public hostname rather than internal localhost.
 */
function buildPublicRedirectUrl(
  request: NextRequest,
  pathname: string,
  searchParams?: URLSearchParams
): URL {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host") || request.nextUrl.host;
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || request.nextUrl.protocol.replace(":", "") || "https";

  const target = new URL(`${proto}://${host}`);
  target.pathname = pathname;
  if (searchParams) {
    target.search = searchParams.toString();
  }
  return target;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = rateLimiter.getClientIp(request);

  // 1. Static assets pass through without overhead
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/icon.svg") ||
    pathname.startsWith("/icon.png") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/public")
  ) {
    return NextResponse.next();
  }

  // 2. Global SQL Injection URL Filter across ALL incoming routes
  for (const [key, value] of request.nextUrl.searchParams.entries()) {
    if (containsSqlInjection(key) || containsSqlInjection(value)) {
      securityLogger.log({
        type: "SQL_INJECTION_BLOCKED",
        severity: "critical",
        ip,
        path: pathname,
        method: request.method,
        description: `Blocked SQL injection in URL parameter "${key}": ${value.slice(0, 40)}`,
      });

      return new NextResponse(
        JSON.stringify({
          success: false,
          error: "Security Alert: Malicious SQL command sequence detected in request query.",
          incidentId: "sec-" + Math.random().toString(36).substring(2, 9),
        }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
          },
        }
      );
    }
  }

  // 3. API Rate Limiting at the Proxy Layer
  if (pathname.startsWith("/api/")) {
    const tier = pathname.startsWith("/api/admin/")
      ? "admin"
      : pathname.startsWith("/api/products")
      ? "catalog"
      : pathname.startsWith("/api/auth/")
      ? "auth"
      : "api";

    const rateResult = rateLimiter.check(request, tier);
    const headers = rateLimiter.getHeaders(rateResult);

    if (!rateResult.allowed) {
      securityLogger.log({
        type: "RATE_LIMIT_EXCEEDED",
        severity: "medium",
        ip,
        path: pathname,
        method: request.method,
        description: `Edge rate limit exceeded on ${pathname}. Retry after ${rateResult.retryAfter}s.`,
      });

      return new NextResponse(
        JSON.stringify({
          success: false,
          error: "Rate limit exceeded. Please wait before retrying.",
          retryAfter: rateResult.retryAfter,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            ...headers,
          },
        }
      );
    }
  }

  // Verify HMAC-signed HttpOnly session cookie (never trust unsigned client cookies)
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(sessionToken);

  // 4. Admin API Protection: Block unauthorized access to /api/admin/*
  if (pathname.startsWith("/api/admin/")) {
    if (!session || !isAdminRole(session.role) || !isAdminIpAllowed(ip)) {
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "high",
        ip,
        path: pathname,
        method: request.method,
        description: "Blocked unauthorized API call to admin endpoint.",
      });

      return new NextResponse(
        JSON.stringify({
          success: false,
          error: "Unauthorized: Greenwave Operations Director privileges required.",
        }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "X-Robots-Tag": "noindex, nofollow, noarchive",
          },
        }
      );
    }
  }

  // 5. Hide Admin Login from Direct Public View / Access (/admin/login)
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    if (!isAdminIpAllowed(ip)) {
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "high",
        ip,
        path: pathname,
        method: request.method,
        description: "Blocked /admin/login access from non-allowlisted IP.",
      });
      return NextResponse.rewrite(new URL("/__not_found__", request.url), { status: 404 });
    }

    // Already authenticated as admin -> forward to /admin
    if (session && isAdminRole(session.role)) {
      return NextResponse.redirect(buildPublicRedirectUrl(request, "/admin"));
    }

    // Check secret portal access key in query (?access=...) or header (x-admin-portal-key)
    const accessKeyParam = request.nextUrl.searchParams.get("access");
    const accessKeyHeader = request.headers.get("x-admin-portal-key");
    const providedKey = accessKeyParam || accessKeyHeader;

    if (providedKey && (await isValidAdminPortalKey(providedKey))) {
      const gateToken = await createAdminGateToken();
      const cleanParams = new URLSearchParams(request.nextUrl.searchParams);
      cleanParams.delete("access");
      const res = NextResponse.redirect(
        buildPublicRedirectUrl(request, pathname, cleanParams)
      );
      res.cookies.set(
        ADMIN_GATE_COOKIE_NAME,
        gateToken,
        getCookieSecurityOptions(60 * 30)
      );
      res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      res.headers.set("Cache-Control", "no-store");
      return res;
    }

    // Otherwise require a valid signed HttpOnly gate cookie
    const gateCookie = request.cookies.get(ADMIN_GATE_COOKIE_NAME)?.value;
    const hasGate = await verifyAdminGateToken(gateCookie);
    if (!hasGate) {
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "medium",
        ip,
        path: pathname,
        method: request.method,
        description: "Blocked direct public access to /admin/login without valid portal gate.",
      });
      return NextResponse.rewrite(new URL("/__not_found__", request.url), { status: 404 });
    }
  }

  // 6. Admin Frontend Route Protection (/admin and /admin/*)
  // Return 404 instead of redirecting to /admin/login so admin login path is never leaked publicly
  if (
    (pathname === "/admin" || pathname.startsWith("/admin/")) &&
    pathname !== "/admin/login" &&
    !pathname.startsWith("/admin/login/")
  ) {
    if (!session || !isAdminRole(session.role) || !isAdminIpAllowed(ip)) {
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "medium",
        ip,
        path: pathname,
        method: request.method,
        description: "Blocked unauthorized access attempt to admin route with 404.",
      });
      return NextResponse.rewrite(new URL("/__not_found__", request.url), { status: 404 });
    }
  }

  // 7. Buyer Protected Routes: /dashboard and /checkout/payment
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/checkout/payment")) {
    if (!session) {
      const params = new URLSearchParams({ redirect: pathname });
      return NextResponse.redirect(buildPublicRedirectUrl(request, "/login", params));
    }
  }

  // 8. Attach Standard Enterprise Security Headers to Allowed Responses
  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
