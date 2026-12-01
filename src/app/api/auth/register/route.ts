import { NextRequest, NextResponse } from "next/server";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { containsSqlInjection, sanitizeHtml } from "@/lib/security/sanitizer";
import { securityLogger } from "@/lib/security/auditLogger";
import { globalBloomFilter } from "@/lib/security/bloomFilter";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  getCookieSecurityOptions,
} from "@/lib/security/session";
import {
  createBuyerRecord,
  findBuyerByEmail,
  isSupabaseConfigured,
  isUsernameTakenOnServer,
} from "@/lib/security/serverAuthStore";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export async function POST(request: NextRequest) {
  const ip = rateLimiter.getClientIp(request);

  const rateResult = rateLimiter.check(request, "auth");
  const rateHeaders = rateLimiter.getHeaders(rateResult);
  if (!rateResult.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many registration attempts. Please try again later." },
      { status: 429, headers: rateHeaders }
    );
  }

  const csrf = verifyRequestOrigin(request);
  if (!csrf.valid) {
    securityLogger.log({
      type: "CSRF_VIOLATION",
      severity: "high",
      ip,
      path: "/api/auth/register",
      method: "POST",
      description: `Blocked cross-origin registration: ${csrf.reason}`,
    });
    return NextResponse.json(
      { success: false, error: "Security Exception: Cross-site request rejected." },
      { status: 403, headers: rateHeaders }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON request body." },
      { status: 400, headers: rateHeaders }
    );
  }

  const companyName = typeof body.company_name === "string" ? body.company_name.trim() : "";
  const contactName = typeof body.contact_name === "string" ? body.contact_name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const abnRaw = typeof body.abn === "string" ? body.abn : "";
  const password = typeof body.password === "string" ? body.password.trim() : "";
  const usernameRaw = typeof body.username === "string" ? body.username : "";

  if (
    containsSqlInjection(companyName) ||
    containsSqlInjection(contactName) ||
    containsSqlInjection(email) ||
    containsSqlInjection(password) ||
    containsSqlInjection(phone) ||
    containsSqlInjection(abnRaw) ||
    containsSqlInjection(usernameRaw)
  ) {
    securityLogger.log({
      type: "SQL_INJECTION_BLOCKED",
      severity: "critical",
      ip,
      path: "/api/auth/register",
      method: "POST",
      description: "Blocked SQL injection attempt during buyer registration.",
    });
    return NextResponse.json(
      {
        success: false,
        error: "Security Alert: Malicious syntax or illegal characters detected in registration fields.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  if (!companyName || !contactName || !email || !password) {
    return NextResponse.json(
      { success: false, error: "Company name, contact name, email, and password are required." },
      { status: 400, headers: rateHeaders }
    );
  }

  const cleanAbn = abnRaw.replace(/\s+/g, "");
  if (!/^\d{11}$/.test(cleanAbn)) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid ABN format. Australian Business Numbers must contain exactly 11 numeric digits.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      {
        success: false,
        error: "Security requirement: Password must be at least 8 characters in length.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  let chosenUsername = usernameRaw ? globalBloomFilter.normalize(usernameRaw) : "";
  if (!chosenUsername) {
    chosenUsername = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 20);
  }

  if (chosenUsername.length < 3 || chosenUsername.length > 30 || !/^[a-zA-Z0-9_.-]+$/.test(chosenUsername)) {
    return NextResponse.json(
      {
        success: false,
        error: "Username must be 3-30 characters long and can only contain letters, numbers, underscores, dots, and hyphens.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  const bloomCheck = globalBloomFilter.checkAvailability(chosenUsername, isUsernameTakenOnServer);
  if (!bloomCheck.available) {
    return NextResponse.json(
      {
        success: false,
        error: `The username "@${chosenUsername}" is already reserved. Please select another handle.`,
      },
      { status: 409, headers: rateHeaders }
    );
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if ((adminEmail && email === adminEmail) || findBuyerByEmail(email)) {
    return NextResponse.json(
      {
        success: false,
        error: "An enterprise account with this corporate email already exists. Please sign in.",
      },
      { status: 409, headers: rateHeaders }
    );
  }

  const formattedAbn = `${cleanAbn.slice(0, 2)} ${cleanAbn.slice(2, 5)} ${cleanAbn.slice(5, 8)} ${cleanAbn.slice(8, 11)}`;
  const safeCompanyName = sanitizeHtml(companyName);
  const safeContactName = sanitizeHtml(contactName);

  let createdProfile: Profile | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            company_name: safeCompanyName,
            contact_name: safeContactName,
            abn: formattedAbn,
          },
        },
      });

      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 400, headers: rateHeaders }
        );
      }

      if (data.user) {
        createdProfile = {
          id: data.user.id,
          role: "buyer",
          username: chosenUsername,
          approval_status: "pending",
          company_name: safeCompanyName,
          contact_name: safeContactName,
          abn: formattedAbn,
          created_at: new Date().toISOString(),
        };
      }
    } catch {
      // Fallback to local server store if Supabase unreachable
    }
  }

  if (!createdProfile) {
    const record = createBuyerRecord({
      email,
      password,
      username: chosenUsername,
      company_name: safeCompanyName,
      contact_name: safeContactName,
      abn: formattedAbn,
    });
    createdProfile = record.profile;
  }

  const sessionToken = await createSessionToken(createdProfile, email);
  const response = NextResponse.json(
    {
      success: true,
      profile: createdProfile,
    },
    { status: 201, headers: { ...rateHeaders, "Cache-Control": "no-store" } }
  );

  response.cookies.set(
    SESSION_COOKIE_NAME,
    sessionToken,
    getCookieSecurityOptions(60 * 60 * 24 * 7)
  );
  response.cookies.delete("greenwave_role");
  response.cookies.delete("greenwave_user_id");

  return response;
}

