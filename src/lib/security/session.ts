/**
 * Greenwave Enterprise - Server-Side Signed Session & Admin Gate Engine
 * Uses HMAC-SHA256 via Web Crypto API for tamper-proof HttpOnly cookies
 * and constant-time secret comparison. Strictly server-side only.
 */

import type { Profile, UserRole } from "@/types/database";

if (typeof window !== "undefined") {
  throw new Error("Security Violation: session.ts must never be imported in client code.");
}

export const SESSION_COOKIE_NAME = "greenwave_session";
export const ADMIN_GATE_COOKIE_NAME = "greenwave_admin_gate";

export interface SessionPayload {
  sub: string;
  role: UserRole;
  email: string;
  profile: Profile;
  iat: number;
  exp: number;
}

interface AdminGatePayload {
  gate: "admin_portal";
  iat: number;
  exp: number;
}

const globalForSecret = globalThis as unknown as {
  __greenwaveEphemeralSecret?: string;
};

function getSigningSecret(): string {
  const configured =
    process.env.AUTH_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (configured && configured.length >= 16 && !configured.startsWith("your-")) {
    return configured;
  }

  if (!globalForSecret.__greenwaveEphemeralSecret) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    globalForSecret.__greenwaveEphemeralSecret = Array.from(bytes, (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  }
  return globalForSecret.__greenwaveEphemeralSecret;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") +
    "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(): Promise<CryptoKey> {
  const secretBytes = new TextEncoder().encode(getSigningSecret());
  return crypto.subtle.importKey(
    "raw",
    secretBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Constant-time string comparison using SHA-256 digest XOR so lengths/prefixes
 * cannot leak via timing side-channels.
 */
export async function timingSafeEqualStrings(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);

  let diff = a.length ^ b.length;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

async function signPayload<T extends object>(payload: T): Promise<string> {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));
  const encodedPayload = bytesToBase64Url(jsonBytes);
  const key = await importHmacKey();
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(encodedPayload)
  );
  const encodedSig = bytesToBase64Url(new Uint8Array(sigBuffer));
  return `${encodedPayload}.${encodedSig}`;
}

async function verifyPayload<T extends { exp: number }>(token: string | undefined): Promise<T | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  try {
    const key = await importHmacKey();
    const sigBytes = base64UrlToBytes(encodedSig);
    const dataBytes = new TextEncoder().encode(encodedPayload);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      dataBytes
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(base64UrlToBytes(encodedPayload));
    const parsed = JSON.parse(payloadJson) as T;
    if (!parsed || typeof parsed.exp !== "number" || Date.now() >= parsed.exp * 1000) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const VALID_ROLES = new Set<UserRole>([
  "buyer",
  "supplier",
  "manufacturer",
  "distributor",
  "sales_manager",
  "operations_manager",
  "admin",
  "super_admin",
]);

export const ADMIN_ROLES = new Set<UserRole>([
  "admin",
  "super_admin",
]);

export const STAFF_ROLES = new Set<UserRole>([
  "sales_manager",
  "operations_manager",
  "admin",
  "super_admin",
]);

export function isAdminRole(role: UserRole | undefined | null): boolean {
  return Boolean(role && ADMIN_ROLES.has(role));
}

export function isStaffRole(role: UserRole | undefined | null): boolean {
  return Boolean(role && STAFF_ROLES.has(role));
}

export async function createSessionToken(profile: Profile, email: string): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttlSec = isStaffRole(profile.role) ? 60 * 60 * 8 : 60 * 60 * 24 * 7;
  const payload: SessionPayload = {
    sub: profile.id,
    role: profile.role,
    email,
    profile,
    iat: nowSec,
    exp: nowSec + ttlSec,
  };
  return signPayload(payload);
}

export async function verifySessionToken(token: string | undefined): Promise<SessionPayload | null> {
  const payload = await verifyPayload<SessionPayload>(token);
  if (!payload || !payload.sub || !VALID_ROLES.has(payload.role)) {
    return null;
  }
  return payload;
}

export async function createAdminGateToken(): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: AdminGatePayload = {
    gate: "admin_portal",
    iat: nowSec,
    exp: nowSec + 60 * 30, // 30 minutes to complete login
  };
  return signPayload(payload);
}

export async function verifyAdminGateToken(token: string | undefined): Promise<boolean> {
  const payload = await verifyPayload<AdminGatePayload>(token);
  return payload?.gate === "admin_portal";
}

export async function isValidAdminPortalKey(candidate: string | null | undefined): Promise<boolean> {
  const configuredKey = process.env.ADMIN_PORTAL_ACCESS_KEY;
  if (!configuredKey || configuredKey.startsWith("replace-with-") || configuredKey.length < 12) {
    return false;
  }
  if (!candidate || typeof candidate !== "string") {
    return false;
  }
  return timingSafeEqualStrings(candidate.trim(), configuredKey);
}

export function isAdminIpAllowed(clientIp: string): boolean {
  const raw = process.env.ADMIN_ALLOWED_IPS?.trim();
  if (!raw) return true;
  const allowlist = raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (allowlist.length === 0) return true;
  return allowlist.includes(clientIp);
}

export function getCookieSecurityOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

