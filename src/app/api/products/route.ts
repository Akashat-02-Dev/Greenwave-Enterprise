import { NextRequest, NextResponse } from "next/server";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { Product } from "@/types/database";
import { rateLimiter } from "@/lib/security/rateLimiter";
import { validateCatalogParams, deepInspectForSqlInjection } from "@/lib/security/sanitizer";
import { securityLogger } from "@/lib/security/auditLogger";
import { verifyRequestOrigin } from "@/lib/security/csrf";
import { assertSafeTable } from "@/lib/security/safeDb";
import { isSupabaseConfigured } from "@/lib/security/serverAuthStore";
import { createClient } from "@/lib/supabase/server";

async function loadCatalogFromDatabase(): Promise<Product[] | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createClient();
    const productsTable = assertSafeTable("products");
    const tiersTable = assertSafeTable("bulk_pricing_tiers");

    const { data: productsData, error: prodError } = await supabase
      .from(productsTable)
      .select(
        "id, name, category, material, available_materials, description, base_price, moq, stock_status, image_url, is_active, lead_time, certifications, created_at"
      )
      .eq("is_active", true);

    if (prodError || !productsData || productsData.length === 0) {
      return null;
    }

    const { data: tiersData } = await supabase
      .from(tiersTable)
      .select("id, product_id, min_qty, max_qty, price_per_unit, created_at")
      .order("min_qty", { ascending: true });

    const tiersByProduct = new Map<string, Product["bulk_pricing_tiers"]>();
    (tiersData || []).forEach((tier) => {
      const existing = tiersByProduct.get(tier.product_id) || [];
      existing.push(tier);
      tiersByProduct.set(tier.product_id, existing);
    });

    return (productsData as Product[]).map((p) => ({
      ...p,
      bulk_pricing_tiers: tiersByProduct.get(p.id) || [],
    }));
  } catch {
    return null;
  }
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  startIndex: number;
  endIndex: number;
}

export interface PaginatedProductsResponse {
  success: boolean;
  products: Product[];
  pagination: PaginationMeta;
  meta: {
    categoryCounts: Record<string, number>;
    materialCounts: Record<string, number>;
    totalCatalogCount: number;
  };
}

function processCatalog(
  allProducts: Product[],
  page: number,
  limit: number,
  category: string,
  material: string,
  stock: string,
  search: string,
  sortBy: string
): PaginatedProductsResponse {
  const categoryCounts: Record<string, number> = {};
  const materialCounts: Record<string, number> = {};

  allProducts.forEach((p) => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    materialCounts[p.material] = (materialCounts[p.material] || 0) + 1;
  });

  // Filter products using safe, parameterized sanitization
  const filtered = allProducts.filter((product) => {
    if (category !== "all" && product.category !== category) return false;
    if (material !== "all" && product.material !== material) return false;
    if (stock !== "all" && product.stock_status !== stock) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = product.name.toLowerCase().includes(q);
      const matchDesc = product.description.toLowerCase().includes(q);
      const matchMat = (product.available_materials || []).some((m) => m.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchMat) return false;
    }
    return true;
  });

  // Sort products
  filtered.sort((a, b) => {
    if (sortBy === "price-asc") return a.base_price - b.base_price;
    if (sortBy === "price-desc") return b.base_price - a.base_price;
    if (sortBy === "moq") return a.moq - b.moq;
    return a.name.localeCompare(b.name);
  });

  // Batch pagination slicing
  const totalProducts = filtered.length;
  const safeLimit = Math.max(1, Math.min(limit, 50));
  const totalPages = Math.max(1, Math.ceil(totalProducts / safeLimit));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const startOffset = (safePage - 1) * safeLimit;
  const paginatedProducts = filtered.slice(startOffset, startOffset + safeLimit);

  const startIndex = totalProducts === 0 ? 0 : startOffset + 1;
  const endIndex = Math.min(startOffset + safeLimit, totalProducts);

  return {
    success: true,
    products: paginatedProducts,
    pagination: {
      page: safePage,
      limit: safeLimit,
      totalProducts,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1,
      startIndex,
      endIndex,
    },
    meta: {
      categoryCounts,
      materialCounts,
      totalCatalogCount: allProducts.length,
    },
  };
}

export async function GET(request: NextRequest) {
  const ip = rateLimiter.getClientIp(request);

  // 1. RATE LIMITING CHECK
  const rateLimitResult = rateLimiter.check(request, "catalog");
  const rateLimitHeaders = rateLimiter.getHeaders(rateLimitResult);

  if (!rateLimitResult.allowed) {
    securityLogger.log({
      type: "RATE_LIMIT_EXCEEDED",
      severity: "medium",
      ip,
      path: "/api/products",
      method: "GET",
      description: `Rate limit of ${rateLimitResult.limit} req/min exceeded. Retry after ${rateLimitResult.retryAfter}s.`,
    });

    return NextResponse.json(
      {
        success: false,
        error: "Too many catalog requests. Rate limit exceeded. Please wait a moment.",
        retryAfter: rateLimitResult.retryAfter,
      },
      {
        status: 429,
        headers: rateLimitHeaders,
      }
    );
  }

  // 2. SQL INJECTION & PARAMETER INTEGRITY CHECK
  const { searchParams } = new URL(request.url);
  const validation = validateCatalogParams(searchParams);

  if (!validation.isValid) {
    securityLogger.log({
      type: "SQL_INJECTION_BLOCKED",
      severity: "critical",
      ip,
      path: "/api/products",
      method: "GET",
      description: `Blocked illegal or malicious query parameters: ${validation.violations.join("; ")}`,
      details: { threats: validation.threats },
    });

    return NextResponse.json(
      {
        success: false,
        error: "Security Alert: Malicious SQL syntax or illegal parameters detected. Request rejected.",
        violations: validation.violations,
      },
      {
        status: 400,
        headers: rateLimitHeaders,
      }
    );
  }

  try {
    const { page, limit, category, material, stock, search, sortBy } = validation.params;
    const dbProducts = await loadCatalogFromDatabase();
    const catalog = dbProducts || INITIAL_PRODUCTS;
    const result = processCatalog(catalog, page, limit, category, material, stock, search, sortBy);

    return NextResponse.json(result, {
      status: 200,
      headers: rateLimitHeaders,
    });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500, headers: rateLimitHeaders }
    );
  }
}

export async function POST(request: NextRequest) {
  const ip = rateLimiter.getClientIp(request);

  // 1. RATE LIMITING CHECK
  const rateLimitResult = rateLimiter.check(request, "catalog");
  const rateLimitHeaders = rateLimiter.getHeaders(rateLimitResult);

  if (!rateLimitResult.allowed) {
    securityLogger.log({
      type: "RATE_LIMIT_EXCEEDED",
      severity: "medium",
      ip,
      path: "/api/products",
      method: "POST",
      description: `Rate limit of ${rateLimitResult.limit} req/min exceeded. Retry after ${rateLimitResult.retryAfter}s.`,
    });

    return NextResponse.json(
      {
        success: false,
        error: "Too many requests. Rate limit exceeded.",
        retryAfter: rateLimitResult.retryAfter,
      },
      { status: 429, headers: rateLimitHeaders }
    );
  }

  // 2. CSRF & ORIGIN CHECK
  const csrfCheck = verifyRequestOrigin(request);
  if (!csrfCheck.valid) {
    securityLogger.log({
      type: "CSRF_VIOLATION",
      severity: "high",
      ip,
      path: "/api/products",
      method: "POST",
      description: `Blocked cross-origin request: ${csrfCheck.reason}`,
    });

    return NextResponse.json(
      { success: false, error: "Security Exception: Cross-site request rejected." },
      { status: 403, headers: rateLimitHeaders }
    );
  }

  // 3. PAYLOAD SIZE CHECK (Max 2MB)
  const contentLength = request.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > 2 * 1024 * 1024) {
    securityLogger.log({
      type: "INVALID_INPUT_ATTEMPT",
      severity: "high",
      ip,
      path: "/api/products",
      method: "POST",
      description: `Oversized payload rejected: ${contentLength} bytes`,
    });

    return NextResponse.json(
      { success: false, error: "Payload too large. Maximum size is 2MB." },
      { status: 413, headers: rateLimitHeaders }
    );
  }

  // 4. SQL INJECTION & PARAMETER INTEGRITY CHECK
  const { searchParams } = new URL(request.url);
  const validation = validateCatalogParams(searchParams);

  if (!validation.isValid) {
    securityLogger.log({
      type: "SQL_INJECTION_BLOCKED",
      severity: "critical",
      ip,
      path: "/api/products",
      method: "POST",
      description: `Blocked illegal query parameters in POST: ${validation.violations.join("; ")}`,
      details: { threats: validation.threats },
    });

    return NextResponse.json(
      {
        success: false,
        error: "Security Alert: Malicious SQL syntax or illegal parameters detected. Request rejected.",
        violations: validation.violations,
      },
      { status: 400, headers: rateLimitHeaders }
    );
  }

  try {
    let customCatalog = INITIAL_PRODUCTS;

    try {
      const body = await request.json();

      // Deep inspect JSON payload for SQL injection attacks
      const bodyInspection = deepInspectForSqlInjection(body);
      if (!bodyInspection.clean) {
        securityLogger.log({
          type: "SQL_INJECTION_BLOCKED",
          severity: "critical",
          ip,
          path: "/api/products",
          method: "POST",
          description: `Blocked SQL injection inside JSON body: ${bodyInspection.detectedThreat}`,
        });

        return NextResponse.json(
          {
            success: false,
            error: "Security Alert: Malicious SQL payload detected inside request body.",
          },
          { status: 400, headers: rateLimitHeaders }
        );
      }

      if (body && Array.isArray(body.customCatalog) && body.customCatalog.length > 0) {
        const sanitizedCatalog = body.customCatalog
          .slice(0, 100)
          .filter(
            (item: unknown): item is Product =>
              Boolean(item) &&
              typeof item === "object" &&
              typeof (item as Product).id === "string" &&
              typeof (item as Product).name === "string" &&
              typeof (item as Product).category === "string" &&
              typeof (item as Product).material === "string" &&
              typeof (item as Product).base_price === "number" &&
              typeof (item as Product).moq === "number"
          );
        if (sanitizedCatalog.length > 0) {
          customCatalog = sanitizedCatalog;
        }
      }
    } catch {
      // Body empty or not JSON, fallback to baseline
    }

    const { page, limit, category, material, stock, search, sortBy } = validation.params;
    const result = processCatalog(customCatalog, page, limit, category, material, stock, search, sortBy);

    return NextResponse.json(result, {
      status: 200,
      headers: rateLimitHeaders,
    });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500, headers: rateLimitHeaders }
    );
  }
}
