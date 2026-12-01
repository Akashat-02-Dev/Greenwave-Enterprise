/**
 * Greenwave Enterprise - Safe Database Access & Query Parameterization
 * Enforces strict input validation, parameterized PostgREST builder calls,
 * and zero raw SQL concatenation to safeguard the database against SQL injection.
 */

import {
  containsSqlInjection,
  sanitizePostgrestFilterValue,
  sanitizeSearchInput,
} from "./sanitizer";
import { securityLogger } from "./auditLogger";

export const ALLOWED_TABLES = new Set([
  "profiles",
  "categories",
  "materials",
  "products",
  "bulk_pricing_tiers",
  "orders",
  "order_items",
]);

export const ALLOWED_PRODUCT_SORT_COLUMNS = new Set([
  "name",
  "base_price",
  "moq",
  "created_at",
]);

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
  public code: string;

  constructor(message: string, code: string = "SECURITY_VIOLATION") {
    super(message);
    this.name = "SafeDatabaseError";
    this.code = code;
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

/**
 * Validates table name against a strict schema allowlist.
 */
export function assertSafeTable(table: string): string {
  assertSafeParameter("table", table);
  if (!ALLOWED_TABLES.has(table)) {
    throw new SafeDatabaseError(
      `Security Exception: Disallowed table reference "${table}".`,
      "DISALLOWED_TABLE"
    );
  }
  return table;
}

/**
 * Validates dynamic ORDER BY column against an explicit allowlist.
 */
export function assertSafeSortColumn(column: string): string {
  assertSafeParameter("sortColumn", column);
  if (!ALLOWED_PRODUCT_SORT_COLUMNS.has(column)) {
    throw new SafeDatabaseError(
      `Security Exception: Disallowed sort column "${column}".`,
      "DISALLOWED_COLUMN"
    );
  }
  return column;
}

/**
 * Builds a PostgREST-safe ILIKE pattern stripped of filter syntax operators.
 */
export function buildSafeIlikePattern(searchQuery: string): string {
  assertSafeParameter("ilikeQuery", searchQuery);
  const safeValue = sanitizePostgrestFilterValue(searchQuery, 80);
  return `%${safeValue}%`;
}
