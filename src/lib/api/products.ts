import { Product } from "@/types/database";
import { INITIAL_PRODUCTS } from "@/lib/mockData";

export interface FetchProductsParams {
  page?: number;
  limit?: number;
  category?: string;
  material?: string;
  stock?: string;
  search?: string;
  sortBy?: "name" | "price-asc" | "price-desc" | "moq";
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

const CATALOG_STORAGE_KEY = "greenwave_enterprise_products_catalog_v2";

/**
 * Fetch a batch of products from /api/products with pagination, filtering, and sorting.
 */
export async function fetchProductsBatch(
  params: FetchProductsParams = {},
  signal?: AbortSignal
): Promise<PaginatedProductsResponse> {
  const query = new URLSearchParams();
  if (params.page !== undefined) query.set("page", params.page.toString());
  if (params.limit !== undefined) query.set("limit", params.limit.toString());
  if (params.category && params.category !== "all") query.set("category", params.category);
  if (params.material && params.material !== "all") query.set("material", params.material);
  if (params.stock && params.stock !== "all") query.set("stock", params.stock);
  if (params.search && params.search.trim()) query.set("search", params.search.trim());
  if (params.sortBy) query.set("sortBy", params.sortBy);

  // Check for client-side catalog modifications (e.g., added/edited products in admin)
  let localCatalog: Product[] | null = null;
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          localCatalog = parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read local catalog override:", e);
    }
  }

  try {
    const url = `/api/products?${query.toString()}`;
    const requestOptions: RequestInit = {
      signal,
      cache: "no-store",
      headers: {
        "Accept": "application/json",
      },
    };

    if (localCatalog) {
      requestOptions.method = "POST";
      requestOptions.headers = {
        ...requestOptions.headers,
        "Content-Type": "application/json",
      };
      requestOptions.body = JSON.stringify({ customCatalog: localCatalog });
    } else {
      requestOptions.method = "GET";
    }

    const res = await fetch(url, requestOptions);
    if (!res.ok) {
      throw new Error(`API responded with status: ${res.status}`);
    }

    const data: PaginatedProductsResponse = await res.json();
    return data;
  } catch (error: any) {
    if (error?.name === "AbortError") {
      throw error;
    }
    console.warn("API batch fetch failed, utilizing resilient client fallback:", error);
    
    // Resilient fallback logic in case of network unavailability
    const allProducts = localCatalog || INITIAL_PRODUCTS;
    const page = params.page || 1;
    const limit = params.limit || 9;
    const category = params.category || "all";
    const material = params.material || "all";
    const stock = params.stock || "all";
    const search = (params.search || "").toLowerCase().trim();
    const sortBy = params.sortBy || "name";

    const categoryCounts: Record<string, number> = {};
    const materialCounts: Record<string, number> = {};

    allProducts.forEach((p) => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
      materialCounts[p.material] = (materialCounts[p.material] || 0) + 1;
    });

    let filtered = allProducts.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (material !== "all" && product.material !== material) return false;
      if (stock !== "all" && product.stock_status !== stock) return false;
      if (search) {
        const matchName = product.name.toLowerCase().includes(search);
        const matchDesc = product.description.toLowerCase().includes(search);
        const matchMat = (product.available_materials || []).some((m) => m.toLowerCase().includes(search));
        if (!matchName && !matchDesc && !matchMat) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === "price-asc") return a.base_price - b.base_price;
      if (sortBy === "price-desc") return b.base_price - a.base_price;
      if (sortBy === "moq") return a.moq - b.moq;
      return a.name.localeCompare(b.name);
    });

    const totalProducts = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalProducts / limit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const startOffset = (safePage - 1) * limit;
    const batch = filtered.slice(startOffset, startOffset + limit);

    return {
      success: true,
      products: batch,
      pagination: {
        page: safePage,
        limit,
        totalProducts,
        totalPages,
        hasNextPage: safePage < totalPages,
        hasPrevPage: safePage > 1,
        startIndex: totalProducts === 0 ? 0 : startOffset + 1,
        endIndex: Math.min(startOffset + limit, totalProducts),
      },
      meta: {
        categoryCounts,
        materialCounts,
        totalCatalogCount: allProducts.length,
      },
    };
  }
}
