/**
 * Greenwave Enterprise - Server-Only Authentication & User Store
 * Stores salted scrypt password hashes on the server (never plaintext passwords,
 * never exposed to client bundles or localStorage).
 * Uses Supabase Auth & RLS when real Supabase credentials are configured.
 */

import { scryptSync, randomBytes, timingSafeEqual } from "crypto";
import type { Profile, BuyerApprovalStatus } from "@/types/database";
import { MOCK_BUYER_PROFILE, MOCK_PENDING_BUYER_PROFILE } from "@/lib/mockData";
import { globalBloomFilter } from "@/lib/security/bloomFilter";

if (typeof window !== "undefined") {
  throw new Error("Security Violation: serverAuthStore.ts must never be imported in client code.");
}

export interface ServerBuyerRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: "buyer";
  profile: Profile;
}

export interface PublicBuyerRecord {
  id: string;
  email: string;
  role: "buyer";
  profile: Profile;
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anon &&
      !url.includes("your-supabase-project-id") &&
      !url.includes("demo-greenwave.supabase.co") &&
      !anon.includes("your-supabase-anon-key") &&
      anon !== "mock_key"
  );
}

const globalStore = globalThis as unknown as {
  __greenwaveBuyerStore?: Map<string, ServerBuyerRecord>;
};

function getBuyerStore(): Map<string, ServerBuyerRecord> {
  if (!globalStore.__greenwaveBuyerStore) {
    const store = new Map<string, ServerBuyerRecord>();

    // Seed baseline B2B buyer records (with server-only env password or unguessable random hash)
    const demoBuyerPwd = process.env.DEMO_BUYER_PASSWORD || randomBytes(24).toString("hex");
    const demoPendingPwd = process.env.DEMO_PENDING_BUYER_PASSWORD || randomBytes(24).toString("hex");

    store.set("procurement@sydneyecohospitality.com.au", {
      id: MOCK_BUYER_PROFILE.id,
      email: "procurement@sydneyecohospitality.com.au",
      passwordHash: hashPassword(demoBuyerPwd),
      role: "buyer",
      profile: { ...MOCK_BUYER_PROFILE },
    });

    store.set("procurement@melbournecatering.com.au", {
      id: MOCK_PENDING_BUYER_PROFILE.id,
      email: "procurement@melbournecatering.com.au",
      passwordHash: hashPassword(demoPendingPwd),
      role: "buyer",
      profile: { ...MOCK_PENDING_BUYER_PROFILE },
    });

    globalStore.__greenwaveBuyerStore = store;
    globalBloomFilter.seed([
      MOCK_BUYER_PROFILE.username || "sydney_eco",
      MOCK_PENDING_BUYER_PROFILE.username || "melbourne_cater",
      "greenwave_admin",
    ]);
  }
  return globalStore.__greenwaveBuyerStore;
}

export function findBuyerByEmail(email: string): ServerBuyerRecord | undefined {
  const store = getBuyerStore();
  return store.get(email.trim().toLowerCase());
}

export function isUsernameTakenOnServer(username: string): boolean {
  const clean = globalBloomFilter.normalize(username);
  const reserved = new Set(["admin", "root", "support", "greenwave_admin", "administrator"]);
  if (reserved.has(clean)) return true;

  const store = getBuyerStore();
  for (const record of store.values()) {
    if ((record.profile.username || "").toLowerCase() === clean) {
      return true;
    }
  }
  return false;
}

export function createBuyerRecord(params: {
  email: string;
  password: string;
  username: string;
  company_name: string;
  contact_name: string;
  abn: string;
}): PublicBuyerRecord {
  const store = getBuyerStore();
  const cleanEmail = params.email.trim().toLowerCase();
  const id = `buyer-${randomBytes(6).toString("hex")}`;

  const profile: Profile = {
    id,
    role: "buyer",
    username: params.username,
    approval_status: "pending",
    company_name: params.company_name,
    contact_name: params.contact_name,
    abn: params.abn,
    created_at: new Date().toISOString(),
  };

  const record: ServerBuyerRecord = {
    id,
    email: cleanEmail,
    passwordHash: hashPassword(params.password),
    role: "buyer",
    profile,
  };

  store.set(cleanEmail, record);
  globalBloomFilter.add(params.username);

  return {
    id: record.id,
    email: record.email,
    role: record.role,
    profile: record.profile,
  };
}

export function listPublicBuyers(): PublicBuyerRecord[] {
  const store = getBuyerStore();
  return Array.from(store.values()).map((r) => ({
    id: r.id,
    email: r.email,
    role: r.role,
    profile: r.profile,
  }));
}

export function updateBuyerApproval(
  userId: string,
  newStatus: BuyerApprovalStatus
): PublicBuyerRecord | null {
  const store = getBuyerStore();
  for (const [key, record] of store.entries()) {
    if (record.id === userId) {
      const updated: ServerBuyerRecord = {
        ...record,
        profile: {
          ...record.profile,
          approval_status: newStatus,
        },
      };
      store.set(key, updated);
      return {
        id: updated.id,
        email: updated.email,
        role: updated.role,
        profile: updated.profile,
      };
    }
  }
  return null;
}

