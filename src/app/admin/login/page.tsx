import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {
  ADMIN_GATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  verifyAdminGateToken,
  verifySessionToken,
} from "@/lib/security/session";
import { AdminLoginForm } from "./AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(sessionToken);

  if (session?.role === "admin") {
    redirect("/admin");
  }

  const gateToken = cookieStore.get(ADMIN_GATE_COOKIE_NAME)?.value;
  const hasValidGate = await verifyAdminGateToken(gateToken);

  if (!hasValidGate) {
    notFound();
  }

  return <AdminLoginForm />;
}
