/**
 * Greenwave Enterprise - Safe Database Access & Query Parameterization
 * Enforces strict input validation, parameterized PostgREST builder calls,
 * and zero raw SQL concatenation to safeguard the database against SQL injection.
 */

import { containsSqlInjection, sanitizeSearchInput } from "./sanitizer";
import { securityLogger } from "./auditLogger";

export interface SafeQueryFilter {
  category?: string;
  material?: string;
  stock?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
}

export class SafeDatabaseError extends Error {
  constructor(message: string, public code: string = "SECURITY_VIOLATION") {
    super(message);
    this.name = "SafeDatabaseError";
  }
}

/**
 * Validates and sanitizes all inputs before any database operation
 */
export function assertSafeParameter(paramName: string, value: unknown): void {
  if (value === undefined || value === null) return;

  if (typeof value === "string") {
    if (containsSqlInjection(value)) {
      securityLogger.log({
        type: "SQL_INJECTION_BLOCKED",
        severity: "critical",
        ip: "internal-db-layer",
        path: "database-query",
        method: "DB_EXEC",
        description: `Blocked SQL injection in DB parameter "${paramName}": ${value.slice(0, 40)}`,
      });
      throw new SafeDatabaseError(
        `Security Exception: Malicious SQL pattern detected in parameter "${paramName}". Operation terminated.`,
        "SQL_INJECTION_DETECTED"
      );
    }
  }
}

/**
 * Builds a parameterized, injection-shielded search query for Supabase PostgREST
 */
export function buildSafeSearchFilter(searchQuery: string): string {
  assertSafeParameter("searchQuery", searchQuery);
  const sanitized = sanitizeSearchInput(searchQuery, 80);
  return sanitized;
}

/**
 * Safely parses and asserts an alphanumeric or UUID identifier
 */
export function assertSafeIdentifier(id: string, name: string = "id"): string {
  if (!id || typeof id !== "string") {
    throw new SafeDatabaseError(`Invalid identifier supplied for ${name}`, "INVALID_ID");
  }

  assertSafeParameter(name, id);

  // Accept valid alphanumeric with dashes and underscores (UUIDs, slugs, prod-bag-01, etc.)
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    securityLogger.log({
      type: "INVALID_INPUT_ATTEMPT",
      severity: "high",
      ip: "internal-db-layer",
      path: "database-query",
      method: "DB_EXEC",
      description: `Suspicious non-alphanumeric characters in identifier "${name}": ${id.slice(0, 30)}`,
    });
    throw new SafeDatabaseError(
      `Security Exception: Invalid characters in ${name}. Identifiers must be alphanumeric.`,
      "ILLEGAL_CHARACTERS"
    );
  }

  return id;
}
