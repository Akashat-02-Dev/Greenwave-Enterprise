import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/security/session";
import { rateLimiter } from "@/lib/security/rateLimiter";

export async function GET(request: NextRequest) {
  const rateLimitResult = rateLimiter.check(request, "api");
  const rateLimitHeaders = rateLimiter.getHeaders(rateLimitResult);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { success: false, authenticated: false, profile: null },
      { status: 429, headers: rateLimitHeaders }
    );
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    return NextResponse.json(
      { success: true, authenticated: false, profile: null },
      {
        status: 200,
        headers: {
          ...rateLimitHeaders,
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return NextResponse.json(
    {
      success: true,
      authenticated: true,
      profile: session.profile,
    },
    {
      status: 200,
      headers: {
        ...rateLimitHeaders,
        "Cache-Control": "no-store",
      },
    }
  );
}

