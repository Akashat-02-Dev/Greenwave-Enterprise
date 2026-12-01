/**
 * Greenwave Enterprise - Deep SQL Injection Defense & Input Sanitization
 * Protects database and API handlers from SQL injection, command injection,
 * parameter tampering, and XSS attacks.
 */

// Comprehensive SQL injection detection signatures
const SQL_INJECTION_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  {
    name: "Classic OR/AND Boolean Tautology",
    regex: /(?:'|"|`)\s*(?:or|and)\s*[\w\d'"`]+\s*=\s*[\w\d'"`]+/i,
  },
  {
    name: "Literal 1=1 or True Tautology",
    regex: /\b(?:or|and)\s+(?:1\s*=\s*1|0\s*=\s*0|true\s*=\s*true)\b/i,
  },
  {
    name: "SQL Comment Sequences (-- or /* */)",
    regex: /(?:--|#|\/\*[\s\S]*?\*\/)/,
  },
  {
    name: "Stacked Query Execution (; followed by SQL command)",
    regex: /;\s*(?:select|insert|update|delete|drop|truncate|alter|create|exec|execute|grant|revoke)\b/i,
  },
  {
    name: "UNION SELECT Data Exfiltration",
    regex: /\bunion\s+(?:all\s+)?select\b/i,
  },
  {
    name: "System Table / Catalog Enumeration",
    regex: /\b(?:information_schema|sys\.tables|sysobjects|pg_catalog|pg_tables|pg_stat_activity)\b/i,
  },
  {
    name: "Time-Based Blind SQL Injection",
    regex: /\b(?:pg_sleep|waitfor\s+delay|benchmark\s*\(|sleep\s*\()/i,
  },
  {
    name: "Destructive DDL/DML Injection",
    regex: /\b(?:drop\s+table|truncate\s+table|alter\s+table|delete\s+from|insert\s+into|xp_cmdshell)\b/i,
  },
  {
    name: "Hex / Char Encoding Bypass",
    regex: /\b(?:char|chr)\s*\(\s*\d+\s*\)|0x[0-9a-f]{4,}/i,
  },
  {
    name: "Null Byte Injection",
    regex: /%00|\\x00|\\0/,
  },
  {
    name: "PostgreSQL Dollar-Quoting or File/Copy Abuse",
    regex: /\$\$|\b(?:pg_read_file|pg_ls_dir|lo_import|lo_export|pg_terminate_backend)\b|\bcopy\b[\s\S]*\b(?:from|to)\b/i,
  },
];

function decodeIteratively(value: string, maxPasses: number = 3): string {
  let current = value;
  for (let i = 0; i < maxPasses; i++) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current;
}

// Whitelist of valid catalog categories
export const ALLOWED_CATEGORIES = new Set([
  "all",
  "sustainable_bags",
  "biodegradable",
  "naturadine",
]);

// Whitelist of valid raw materials
export const ALLOWED_MATERIALS = new Set([
  "all",
  "jute",
  "juco",
  "cotton",
  "canvas",
  "hemp",
  "hessian",
  "vegetable_starch",
  "areca",
  "bagasse",
  "bamboo",
]);

// Whitelist of valid stock statuses
export const ALLOWED_STOCK_STATUSES = new Set([
  "all",
  "in_stock",
  "low_stock",
  "out_of_stock",
]);

// Whitelist of valid sort options
export const ALLOWED_SORT_OPTIONS = new Set([
  "name",
  "price-asc",
  "price-desc",
  "moq",
]);

/**
 * Scans a string for malicious SQL injection patterns.
 * Returns true if any signature matches.
 */
export function containsSqlInjection(value: string): boolean {
  if (!value || typeof value !== "string") return false;

  // Iteratively decode to defeat double/triple URL-encoding bypasses
  const normalized = decodeIteratively(value);

  return SQL_INJECTION_PATTERNS.some(
    (pattern) => pattern.regex.test(value) || pattern.regex.test(normalized)
  );
}

/**
 * Returns names of detected SQL threats, or empty array if clean.
 */
export function detectSqlThreats(value: string): string[] {
  if (!value || typeof value !== "string") return [];

  const normalized = decodeIteratively(value);

  const detected: string[] = [];
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.regex.test(value) || pattern.regex.test(normalized)) {
      detected.push(pattern.name);
    }
  }

  return detected;
}

/**
 * Sanitizes search terms by stripping dangerous SQL punctuation and control characters
 * while escaping wildcard characters (_ and %) to prevent LIKE-query wildcard DoS.
 */
export function sanitizeSearchInput(input: string, maxLength: number = 80): string {
  if (!input || typeof input !== "string") return "";

  // 1. Trim and limit length
  let sanitized = input.trim().slice(0, maxLength);

  // 2. Remove null bytes and control chars
  sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, "");

  // 3. Remove raw SQL quotes and comments
  sanitized = sanitized.replace(/['"`\\;]/g, "");
  sanitized = sanitized.replace(/--|\/\*|\*\//g, "");

  // 4. Escape SQL LIKE wildcards (% and _) so they are treated as literal text
  sanitized = sanitized.replace(/[%_]/g, (match) => `\\${match}`);

  return sanitized.trim();
}

/**
 * Strips PostgREST filter operator syntax characters (comma, parens, colon, asterisk)
 * so user search text cannot alter `.or()` / `.filter()` clauses.
 */
export function sanitizePostgrestFilterValue(input: string, maxLength: number = 80): string {
  const base = sanitizeSearchInput(input, maxLength);
  return base.replace(/[(),:*]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Sanitizes HTML to prevent Cross-Site Scripting (XSS)
 */
export function sanitizeHtml(input: string): string {
  if (!input || typeof input !== "string") return "";

  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "");
}

export interface ValidatedCatalogParams {
  isValid: boolean;
  violations: string[];
  threats: string[];
  params: {
    page: number;
    limit: number;
    category: string;
    material: string;
    stock: string;
    search: string;
    sortBy: string;
  };
}

/**
 * Validates and strictly sanitizes catalog API query parameters.
 * Detects SQL injection attempts, checks parameter boundaries,
 * and validates against predefined whitelists.
 */
export function validateCatalogParams(searchParams: URLSearchParams): ValidatedCatalogParams {
  const violations: string[] = [];
  const threats: string[] = [];

  // 1. Extract raw parameters
  const rawPage = searchParams.get("page") || "1";
  const rawLimit = searchParams.get("limit") || "9";
  const rawCategory = searchParams.get("category") || "all";
  const rawMaterial = searchParams.get("material") || "all";
  const rawStock = searchParams.get("stock") || "all";
  const rawSearch = searchParams.get("search") || "";
  const rawSortBy = searchParams.get("sortBy") || "name";

  // 2. Check for SQL injection across all inputs
  const allParams = [rawPage, rawLimit, rawCategory, rawMaterial, rawStock, rawSearch, rawSortBy];
  for (const param of allParams) {
    const detected = detectSqlThreats(param);
    if (detected.length > 0) {
      threats.push(...detected);
      violations.push(`Malicious SQL signature detected in parameter: "${param.slice(0, 30)}"`);
    }
  }

  // 3. Strict integer bounds validation for page and limit
  const trimmedPage = rawPage.trim();
  const parsedPage = /^\d+$/.test(trimmedPage) ? Number(trimmedPage) : NaN;
  if (isNaN(parsedPage) || parsedPage < 1 || parsedPage > 1000) {
    violations.push("Page parameter must be an integer between 1 and 1000");
  }

  const trimmedLimit = rawLimit.trim();
  const parsedLimit = /^\d+$/.test(trimmedLimit) ? Number(trimmedLimit) : NaN;
  if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
    violations.push("Limit parameter must be an integer between 1 and 50");
  }

  // 4. Whitelist validations
  const cleanCategory = rawCategory.toLowerCase().trim();
  if (!ALLOWED_CATEGORIES.has(cleanCategory)) {
    violations.push(`Invalid category: "${cleanCategory}". Must be one of allowed taxonomy terms.`);
  }

  const cleanMaterial = rawMaterial.toLowerCase().trim();
  if (!ALLOWED_MATERIALS.has(cleanMaterial)) {
    violations.push(`Invalid material: "${cleanMaterial}". Must be one of allowed biomass types.`);
  }

  const cleanStock = rawStock.toLowerCase().trim();
  if (!ALLOWED_STOCK_STATUSES.has(cleanStock)) {
    violations.push(`Invalid stock filter: "${cleanStock}". Must be one of allowed stock statuses.`);
  }

  const cleanSortBy = rawSortBy.toLowerCase().trim();
  if (!ALLOWED_SORT_OPTIONS.has(cleanSortBy)) {
    violations.push(`Invalid sort option: "${cleanSortBy}". Must be one of allowed sort keys.`);
  }

  // 5. Sanitize search string
  const cleanSearch = sanitizeSearchInput(rawSearch, 80);

  const isValid = violations.length === 0;

  return {
    isValid,
    violations,
    threats: Array.from(new Set(threats)),
    params: {
      page: Math.max(1, Math.min(parsedPage || 1, 1000)),
      limit: Math.max(1, Math.min(parsedLimit || 9, 50)),
      category: ALLOWED_CATEGORIES.has(cleanCategory) ? cleanCategory : "all",
      material: ALLOWED_MATERIALS.has(cleanMaterial) ? cleanMaterial : "all",
      stock: ALLOWED_STOCK_STATUSES.has(cleanStock) ? cleanStock : "all",
      search: cleanSearch,
      sortBy: ALLOWED_SORT_OPTIONS.has(cleanSortBy) ? cleanSortBy : "name",
    },
  };
}

/**
 * Deep checks an object recursively to ensure no string values contain SQL injection payloads
 */
export function deepInspectForSqlInjection(obj: unknown, maxDepth: number = 4): { clean: boolean; detectedThreat?: string } {
  if (maxDepth <= 0 || !obj) return { clean: true };

  if (typeof obj === "string") {
    if (containsSqlInjection(obj)) {
      const threats = detectSqlThreats(obj);
      return { clean: false, detectedThreat: threats[0] || "SQL Injection Payload" };
    }
    return { clean: true };
  }

  if (Array.isArray(obj)) {
    for (const item of obj) {
      const result = deepInspectForSqlInjection(item, maxDepth - 1);
      if (!result.clean) return result;
    }
    return { clean: true };
  }

  if (typeof obj === "object") {
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      if (containsSqlInjection(key)) {
        return { clean: false, detectedThreat: "SQL Injection in JSON object key" };
      }
      const val = (obj as Record<string, unknown>)[key];
      const result = deepInspectForSqlInjection(val, maxDepth - 1);
      if (!result.clean) return result;
    }
  }

  return { clean: true };
}
