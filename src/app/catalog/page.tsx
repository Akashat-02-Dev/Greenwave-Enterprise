"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { INITIAL_CATEGORIES, INITIAL_MATERIALS, getPlatformCategories, getPlatformMaterials } from "@/lib/mockData";
import { fetchProductsBatch, PaginationMeta } from "@/lib/api/products";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Product, CategoryDefinition, MaterialDefinition } from "@/types/database";
import { 
  Search, 
  SlidersHorizontal, 
  Leaf, 
  Sparkles, 
  Filter, 
  ShoppingBag, 
  Recycle, 
  UtensilsCrossed, 
  Package, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight,
  RotateCcw,
  Layers,
  ArrowUpDown
} from "lucide-react";

function ProductSkeletonCard() {
  return (
    <div className="rounded-3xl border border-stone-200 bg-white overflow-hidden shadow-sm animate-pulse flex flex-col justify-between">
      <div className="aspect-[4/3] bg-stone-200/80 w-full" />
      <div className="p-6 space-y-3.5 flex-1">
        <div className="flex gap-2">
          <div className="h-5 bg-stone-200 rounded-full w-24" />
          <div className="h-5 bg-stone-200 rounded-full w-20" />
        </div>
        <div className="h-6 bg-stone-200 rounded-md w-4/5" />
        <div className="space-y-2">
          <div className="h-3 bg-stone-200 rounded w-full" />
          <div className="h-3 bg-stone-200 rounded w-3/4" />
        </div>
        <div className="pt-3 border-t border-stone-100 flex justify-between items-center">
          <div className="h-6 bg-stone-200 rounded w-24" />
          <div className="h-4 bg-stone-200 rounded w-16" />
        </div>
      </div>
      <div className="p-6 pt-0">
        <div className="h-10 bg-stone-200 rounded-full w-full" />
      </div>
    </div>
  );
}

function getPageNumbers(currentPage: number, totalPages: number): (number | string)[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, 4, "...", totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}

export default function CatalogPage() {
  // Batch Products & Pagination State
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    totalProducts: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
    startIndex: 0,
    endIndex: 0,
  });
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [totalCatalogCount, setTotalCatalogCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters & Sorting State
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(9);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedMaterial, setSelectedMaterial] = useState<string>("all");
  const [selectedStock, setSelectedStock] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<"name" | "price-asc" | "price-desc" | "moq">("name");

  // Taxonomies
  const [categoriesList, setCategoriesList] = useState<CategoryDefinition[]>(INITIAL_CATEGORIES);
  const [materialsList, setMaterialsList] = useState<MaterialDefinition[]>(INITIAL_MATERIALS);

  const gridTopRef = useRef<HTMLDivElement>(null);

  // Search input debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load platform taxonomy registries
  useEffect(() => {
    setCategoriesList(getPlatformCategories());
    setMaterialsList(getPlatformMaterials());

    const handleCatalogUpdate = () => {
      setCategoriesList(getPlatformCategories());
      setMaterialsList(getPlatformMaterials());
      loadBatch(page, limit);
    };

    window.addEventListener("greenwave_catalog_updated", handleCatalogUpdate);
    return () => window.removeEventListener("greenwave_catalog_updated", handleCatalogUpdate);
  }, []);

  // Fetch product batch via API
  const loadBatch = async (targetPage: number, targetLimit: number) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetchProductsBatch({
        page: targetPage,
        limit: targetLimit,
        category: selectedCategory,
        material: selectedMaterial,
        stock: selectedStock,
        search: debouncedSearch,
        sortBy,
      });

      if (response && response.success) {
        setProducts(response.products);
        setPagination(response.pagination);
        if (response.meta) {
          setCategoryCounts(response.meta.categoryCounts || {});
          setTotalCatalogCount(response.meta.totalCatalogCount || response.pagination.totalProducts);
        }
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("Batch fetch failed:", err);
        setErrorMsg("Unable to load product batch. Please retry.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
    loadBatch(1, limit);
  }, [selectedCategory, selectedMaterial, selectedStock, debouncedSearch, sortBy, limit]);

  // Handle page navigation
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === page) return;
    setPage(newPage);
    loadBatch(newPage, limit);

    // Smooth scroll back to catalog controls
    if (gridTopRef.current) {
      gridTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSelectedMaterial("all");
    setSelectedStock("all");
    setSearchQuery("");
    setDebouncedSearch("");
    setSortBy("name");
    setPage(1);
  };

  // Category icon mapping helper
  const getCategoryIcon = (slug: string) => {
    if (slug.includes("bag")) return ShoppingBag;
    if (slug.includes("bio") || slug.includes("starch")) return Recycle;
    if (slug.includes("natura") || slug.includes("dine") || slug.includes("table")) return UtensilsCrossed;
    return Package;
  };

  // Dynamic Category Tabs with live counts
  const categoriesTabs = [
    {
      id: "all",
      label: "All Categories",
      icon: Leaf,
      count: totalCatalogCount || 26,
    },
    ...categoriesList.map((cat) => ({
      id: cat.slug,
      label: cat.name,
      icon: getCategoryIcon(cat.slug),
      count: categoryCounts[cat.slug] ?? 0,
    })),
  ];

  // Dynamic Material Pills
  const activeMaterials = useMemo(() => {
    if (selectedCategory === "all") {
      return [
        { id: "all", label: "All Materials" },
        ...materialsList.map((m) => ({ id: m.slug, label: m.name })),
      ];
    }
    return [
      { id: "all", label: "All Category Materials" },
      ...materialsList.map((m) => ({ id: m.slug, label: m.name })),
    ];
  }, [selectedCategory, materialsList]);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8" ref={gridTopRef}>
      {/* Catalog Header Banner */}
      <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-stone-200/80 shadow-sm relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-[#2C797F]/30 text-[#114C4A] text-xs font-semibold">
            <Leaf className="w-3.5 h-3.5 text-[#2C797F]" />
            <span>Australian Certified B2B Wholesale Catalog</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#114C4A] tracking-tight">
            Sustainable Wholesale Catalog
          </h1>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Direct-from-source renewable packaging, commercial carry solutions, and certified single-use food service alternatives. All items are delivered with tiered volume pricing, Australian compostability standards (AS 4736 / AS 5810), and custom brand finishing.
          </p>
        </div>
      </div>

      {/* Category Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {categoriesTabs.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setSelectedMaterial("all");
              }}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all text-left ${
                isActive
                  ? "bg-[#114C4A] text-white border-[#114C4A] shadow-lg shadow-[#114C4A]/20"
                  : "bg-white/80 hover:bg-white text-stone-700 border-stone-200"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isActive ? "bg-white/20 text-white" : "bg-teal-50 text-[#114C4A]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold truncate">{cat.label}</div>
                <div className={`text-[10px] ${isActive ? "text-teal-100" : "text-stone-500"}`}>
                  {cat.count} Wholesale Products
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter, Search & Batch Size Controls */}
      <div className="glass-card p-6 rounded-2xl border border-stone-200 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          {/* Material Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {activeMaterials.map((mat) => (
              <button
                key={mat.id}
                onClick={() => setSelectedMaterial(mat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedMaterial === mat.id
                    ? "bg-[#114C4A] text-white shadow-md shadow-[#114C4A]/20"
                    : "bg-white text-stone-700 hover:bg-stone-50 border border-stone-200"
                }`}
              >
                {mat.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[280px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products, materials, specs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-full bg-white border border-stone-300 focus:outline-none focus:border-[#114C4A] focus:ring-1 focus:ring-[#114C4A]"
            />
          </div>
        </div>

        {/* Secondary Filters & Sort Controls Bar */}
        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600">
          <div className="flex items-center gap-4">
            <span className="font-medium flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <span>Stock Status:</span>
            </span>
            <select
              value={selectedStock}
              onChange={(e) => setSelectedStock(e.target.value)}
              className="bg-white border border-stone-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#114C4A]"
            >
              <option value="all">All Availability</option>
              <option value="in_stock">In Stock (Sydney Hub)</option>
              <option value="low_stock">Low Stock</option>
            </select>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-medium flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-stone-400" />
                <span>Sort By:</span>
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white border border-stone-200 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#114C4A]"
              >
                <option value="name">Product Name (A-Z)</option>
                <option value="price-asc">Base Price (Lowest first)</option>
                <option value="price-desc">Base Price (Highest first)</option>
                <option value="moq">Minimum Order Quantity (Lowest MOQ)</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pl-4 border-l border-stone-200">
              <span className="font-medium text-stone-500">Batch Limit:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-white border border-stone-200 rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-[#114C4A]"
              >
                <option value="6">6 per batch</option>
                <option value="9">9 per batch</option>
                <option value="12">12 per batch</option>
                <option value="18">18 per batch</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Grid View & Real-time Batch Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500 px-1 py-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span>
              Showing <strong>{pagination.startIndex}–{pagination.endIndex}</strong> of{" "}
              <strong>{pagination.totalProducts}</strong> wholesale products
            </span>
            <span className="hidden sm:inline text-stone-300">•</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#114C4A] font-bold text-[11px] border border-emerald-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#114C4A]" />
              <span>Batch {pagination.page} of {pagination.totalPages}</span>
            </span>
            {isLoading && (
              <span className="text-emerald-700 font-medium animate-pulse text-[11px]">
                Fetching batch via API...
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-stone-400 text-[11px]">
            <Layers className="w-3.5 h-3.5 text-[#114C4A]" />
            <span>Direct Port Dispatch (Sydney • Melbourne • Brisbane)</span>
          </div>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              onClick={() => loadBatch(page, limit)}
              className="px-3 py-1 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition"
            >
              Retry
            </button>
          </div>
        )}

        {/* Grid or Skeletons or Empty State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: limit }).map((_, idx) => (
              <ProductSkeletonCard key={`skel-${idx}`} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="glass-card text-center py-16 rounded-3xl border border-stone-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
              <Package className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-stone-800">No Wholesale Products Found</h3>
              <p className="text-stone-500 text-xs max-w-sm mx-auto">
                No products match the selected category, material, stock status, or search query.
              </p>
            </div>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#114C4A] text-white text-xs font-semibold hover:bg-[#0C3E3B] transition shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* ===================================================================== */}
        {/* PAGINATION CONTROLS BAR                                               */}
        {/* ===================================================================== */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="pt-8 pb-4 border-t border-stone-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Batch Status Info */}
            <div className="text-xs text-stone-500">
              Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> ({pagination.totalProducts} items total)
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {/* First Page Button */}
              <button
                onClick={() => handlePageChange(1)}
                disabled={!pagination.hasPrevPage}
                title="First Page"
                className="p-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>

              {/* Previous Page Button */}
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={!pagination.hasPrevPage}
                title="Previous Batch"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition text-xs font-medium"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Prev</span>
              </button>

              {/* Numbered Page Buttons */}
              {getPageNumbers(pagination.page, pagination.totalPages).map((pageNum, idx) => {
                if (pageNum === "...") {
                  return (
                    <span key={`dots-${idx}`} className="px-2 text-stone-400 text-xs">
                      ...
                    </span>
                  );
                }

                const isActive = pageNum === pagination.page;
                return (
                  <button
                    key={`page-${pageNum}`}
                    onClick={() => handlePageChange(pageNum as number)}
                    className={`min-w-[36px] h-9 px-2 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? "bg-[#114C4A] text-white shadow-md shadow-[#114C4A]/20"
                        : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              {/* Next Page Button */}
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={!pagination.hasNextPage}
                title="Next Batch"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition text-xs font-medium"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Last Page Button */}
              <button
                onClick={() => handlePageChange(pagination.totalPages)}
                disabled={!pagination.hasNextPage}
                title="Last Page"
                className="p-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>

            {/* Batch Selector Shortcut */}
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span>Per batch:</span>
              <div className="flex items-center gap-1">
                {[6, 9, 12].map((bSize) => (
                  <button
                    key={`size-${bSize}`}
                    onClick={() => {
                      setLimit(bSize);
                      setPage(1);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-semibold transition ${
                      limit === bSize
                        ? "bg-teal-50 text-[#114C4A] font-bold border border-[#2C797F]/30"
                        : "text-stone-500 hover:text-stone-900 hover:bg-stone-100"
                    }`}
                  >
                    {bSize}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
