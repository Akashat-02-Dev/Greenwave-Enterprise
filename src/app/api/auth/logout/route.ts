import { NextRequest, NextResponse } from "next/server";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import {
  ADMIN_GATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/security/session";
import { isSupabaseConfigured } from "@/lib/security/serverAuthStore";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const csrf = verifyRequestOrigin(request);
  if (!csrf.valid) {
    return NextResponse.json(
      { success: false, error: "Security Exception: Cross-site request rejected." },
      { status: 403 }
    );
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if session already invalid
    }
  }

  const response = NextResponse.json(
    { success: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(ADMIN_GATE_COOKIE_NAME);
  response.cookies.delete("greenwave_role");
  response.cookies.delete("greenwave_user_id");

  return response;
}

