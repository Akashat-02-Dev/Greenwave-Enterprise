import test from "node:test";
import assert from "node:assert/strict";

import {
  containsSqlInjection,
  detectSqlThreats,
  sanitizePostgrestFilterValue,
  validateCatalogParams,
} from "../../src/lib/security/sanitizer.ts";
import {
  assertSafeIdentifier,
  assertSafeSortColumn,
  assertSafeTable,
  buildSafeIlikePattern,
  SafeDatabaseError,
} from "../../src/lib/security/safeDb.ts";
import {
  createAdminGateToken,
  createSessionToken,
  isAdminIpAllowed,
  isValidAdminPortalKey,
  timingSafeEqualStrings,
  verifyAdminGateToken,
  verifySessionToken,
} from "../../src/lib/security/session.ts";
import { verifyRequestOrigin } from "../../src/lib/security/csrf.ts";
import { bruteForceProtector } from "../../src/lib/security/bruteForceProtection.ts";
import { rateLimiter } from "../../src/lib/security/rateLimiter.ts";

function makeMockRequest({
  method = "POST",
  host = "greenwave.example.com",
  origin = undefined,
  referer = undefined,
  secFetchSite = undefined,
  ip = "203.0.113.42",
} = {}) {
  const headerMap = new Map();
  headerMap.set("host", host);
  if (origin) headerMap.set("origin", origin);
  if (referer) headerMap.set("referer", referer);
  if (secFetchSite) headerMap.set("sec-fetch-site", secFetchSite);
  if (ip) headerMap.set("x-forwarded-for", ip);

  return {
    method,
    headers: {
      get(key) {
        return headerMap.get(key.toLowerCase()) ?? null;
      },
    },
    nextUrl: {
      host,
      pathname: "/api/test",
    },
  };
}

test("SQL injection shield blocks classic, double-encoded, and PostgreSQL payloads", () => {
  const attacks = [
    "' OR '1'='1",
    "admin' --",
    "1; DROP TABLE users;",
    "UNION ALL SELECT username, password FROM profiles",
    "%2527%2520UNION%2520SELECT%2520*%2520FROM%2520profiles",
    "$$DO BEGIN PERFORM pg_sleep(5); END$$",
    "SELECT pg_read_file('/etc/passwd')",
  ];

  for (const payload of attacks) {
    assert.equal(containsSqlInjection(payload), true, `Expected SQLi match for: ${payload}`);
    assert.ok(detectSqlThreats(payload).length > 0);
  }

  assert.equal(containsSqlInjection("Golden Jute Shopping Tote"), false);
  assert.equal(containsSqlInjection("Areca Palm Leaf Plate 10-inch"), false);
});

test("Catalog parameter validation rejects malformed ints and disallowed enums", () => {
  const clean = validateCatalogParams(
    new URLSearchParams("page=2&limit=12&category=sustainable_bags&material=jute&sortBy=price-asc")
  );
  assert.equal(clean.isValid, true);
  assert.equal(clean.params.page, 2);

  const badInt = validateCatalogParams(new URLSearchParams("page=1abc&limit=9"));
  assert.equal(badInt.isValid, false);

  const badCategory = validateCatalogParams(new URLSearchParams("category=users;drop"));
  assert.equal(badCategory.isValid, false);
});

test("safeDb enforces table, column, identifier, and PostgREST filter allowlists", () => {
  assert.equal(assertSafeTable("products"), "products");
  assert.throws(() => assertSafeTable("pg_shadow"), SafeDatabaseError);

  assert.equal(assertSafeSortColumn("base_price"), "base_price");
  assert.throws(() => assertSafeSortColumn("1;DROP TABLE orders"), SafeDatabaseError);

  assert.equal(assertSafeIdentifier("prod-bag-01"), "prod-bag-01");
  assert.throws(() => assertSafeIdentifier("prod' OR 1=1--"), SafeDatabaseError);

  const safePattern = buildSafeIlikePattern("jute,is_active.eq.false,(1=1)");
  assert.equal(safePattern.includes(","), false);
  assert.equal(safePattern.includes("("), false);
  assert.equal(sanitizePostgrestFilterValue("bag:test*"), "bag test");
});

test("Signed session tokens prevent role tampering and reject forged signatures", async () => {
  process.env.AUTH_SESSION_SECRET = "test-only-super-secret-signing-key-2026-abcdef";

  const buyerProfile = {
    id: "buyer-123",
    role: "buyer",
    company_name: "Test Co",
    contact_name: "Alex",
    abn: "51 824 753 556",
    approval_status: "approved",
    created_at: new Date().toISOString(),
  };

  const token = await createSessionToken(buyerProfile, "buyer@test.com.au");
  const verified = await verifySessionToken(token);
  assert.ok(verified);
  assert.equal(verified.role, "buyer");
  assert.equal(verified.sub, "buyer-123");

  // Tamper payload to elevate role to admin
  const [payloadB64, sigB64] = token.split(".");
  const payloadObj = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  payloadObj.role = "admin";
  payloadObj.profile.role = "admin";
  const tamperedToken = `${Buffer.from(JSON.stringify(payloadObj)).toString("base64url")}.${sigB64}`;

  assert.equal(await verifySessionToken(tamperedToken), null);
  assert.equal(await verifySessionToken("invalid.token"), null);
});

test("Admin portal gate requires configured key and valid HMAC gate token", async () => {
  process.env.AUTH_SESSION_SECRET = "test-only-super-secret-signing-key-2026-abcdef";
  process.env.ADMIN_PORTAL_ACCESS_KEY = "unit-test-private-portal-key-9911";

  assert.equal(await isValidAdminPortalKey("unit-test-private-portal-key-9911"), true);
  assert.equal(await isValidAdminPortalKey("wrong-key"), false);
  assert.equal(await isValidAdminPortalKey(""), false);

  const gateToken = await createAdminGateToken();
  assert.equal(await verifyAdminGateToken(gateToken), true);
  assert.equal(await verifyAdminGateToken(gateToken + "x"), false);

  assert.equal(await timingSafeEqualStrings("abc123", "abc123"), true);
  assert.equal(await timingSafeEqualStrings("abc123", "abc124"), false);

  process.env.ADMIN_ALLOWED_IPS = "10.0.0.5, 127.0.0.1";
  assert.equal(isAdminIpAllowed("10.0.0.5"), true);
  assert.equal(isAdminIpAllowed("198.51.100.2"), false);
  delete process.env.ADMIN_ALLOWED_IPS;
});

test("CSRF protection blocks cross-origin and headerless mutations", () => {
  assert.equal(verifyRequestOrigin(makeMockRequest({ method: "GET" })).valid, true);

  assert.equal(
    verifyRequestOrigin(
      makeMockRequest({
        method: "POST",
        host: "greenwave.example.com",
        origin: "https://greenwave.example.com",
      })
    ).valid,
    true
  );

  assert.equal(
    verifyRequestOrigin(
      makeMockRequest({
        method: "POST",
        host: "greenwave.example.com",
        origin: "https://evil.example.net",
      })
    ).valid,
    false
  );

  // Headerless POST without Origin, Referer, or Sec-Fetch-Site must be rejected
  assert.equal(
    verifyRequestOrigin(
      makeMockRequest({
        method: "POST",
        host: "greenwave.example.com",
      })
    ).valid,
    false
  );
});

test("Brute-force protector locks out after 5 failed attempts and resets on success", () => {
  const id = "test-lockout@example.com";
  for (let i = 0; i < 4; i++) {
    const res = bruteForceProtector.recordFailedAttempt(id);
    assert.equal(res.locked, false);
  }
  const fifth = bruteForceProtector.recordFailedAttempt(id);
  assert.equal(fifth.locked, true);
  assert.equal(bruteForceProtector.isLockedOut(id).locked, true);

  bruteForceProtector.recordSuccessfulAttempt(id);
  assert.equal(bruteForceProtector.isLockedOut(id).locked, false);
});

test("Rate limiter enforces strict tier request quota", () => {
  const req = makeMockRequest({ method: "POST", ip: "198.51.100.99" });
  for (let i = 0; i < 5; i++) {
    const res = rateLimiter.check(req, "strict");
    assert.equal(res.allowed, true);
  }
  const blocked = rateLimiter.check(req, "strict");
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfter >= 1);
});

