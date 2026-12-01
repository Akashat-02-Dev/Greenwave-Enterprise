import { NextResponse, type NextRequest } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { containsSqlInjection } from "@/lib/security/sanitizer";
import { securityLogger } from "@/lib/security/auditLogger";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = rateLimiter.getClientIp(request);

  // 1. Static assets and internal next requests pass through without overhead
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
  // Blocks attackers attempting to pass SQL injection payloads via URL queries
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

  // 3. API Rate Limiting at the Edge/Proxy Layer
  if (pathname.startsWith("/api/")) {
    const tier = pathname.startsWith("/api/admin/")
      ? "admin"
      : pathname.startsWith("/api/products")
      ? "catalog"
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

  const roleCookie = request.cookies.get("greenwave_role")?.value;

  // 4. Admin API Protection: Block unauthorized access to /api/admin/*
  if (pathname.startsWith("/api/admin/")) {
    if (roleCookie !== "admin") {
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
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }

  // 5. Admin Frontend Gateway Route Protection (Allow /admin/login publicly)
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    if (roleCookie !== "admin") {
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "medium",
        ip,
        path: pathname,
        method: request.method,
        description: "Redirected unauthorized user attempting to access admin UI.",
      });

      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("error", "unauthorized");
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  // 6. Buyer Protected Routes: /dashboard and /checkout/payment
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/checkout/payment")) {
    if (!roleCookie || roleCookie === "guest") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  // 7. Attach Standard Enterprise Security Headers to Allowed Responses
  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
