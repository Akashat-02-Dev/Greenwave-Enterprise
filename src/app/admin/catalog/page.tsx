"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  INITIAL_PRODUCTS, 
  INITIAL_CATEGORIES, 
  INITIAL_MATERIALS,
  getPlatformProducts, 
  savePlatformProducts, 
  getPlatformCategories,
  savePlatformCategories,
  getPlatformMaterials,
  savePlatformMaterials,
  resetPlatformProducts 
} from "@/lib/mockData";
import { useAuth } from "@/lib/auth/AuthContext";
import { Product, ProductCategory, ProductMaterial, StockStatus, CategoryDefinition, MaterialDefinition } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MaterialBadge, StockBadge, CategoryBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { 
  ArrowLeft, 
  Plus, 
  Layers, 
  Edit3, 
  Trash2, 
  Check, 
  Sparkles,
  Save,
  X,
  Search,
  RotateCcw,
  CheckCircle2,
  Package,
  Award,
  Clock,
  Filter,
  FolderTree,
  Leaf,
  Tags,
  CheckSquare,
  Square,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export default function AdminCatalogPage() {
  const { profile, isAuthenticated, isInitialized } = useAuth();

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "admin")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  // Navigation Tabs: 'products' | 'categories' | 'materials'
  const [activeTab, setActiveTab] = useState<"products" | "categories" | "materials">("products");

  // State registries
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryDefinition[]>(INITIAL_CATEGORIES);
  const [materials, setMaterials] = useState<MaterialDefinition[]>(INITIAL_MATERIALS);

  // Filter / Search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Product Modal State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNewProduct, setIsAddingNewProduct] = useState<boolean>(false);

  // Category Modal State
  const [editingCategory, setEditingCategory] = useState<CategoryDefinition | null>(null);
  const [isAddingNewCategory, setIsAddingNewCategory] = useState<boolean>(false);
  const [categoryFormData, setCategoryFormData] = useState<{
    name: string;
    slug: string;
    description: string;
  }>({
    name: "",
    slug: "",
    description: "",
  });

  // Material Modal State
  const [editingMaterial, setEditingMaterial] = useState<MaterialDefinition | null>(null);
  const [isAddingNewMaterial, setIsAddingNewMaterial] = useState<boolean>(false);
  const [materialFormData, setMaterialFormData] = useState<{
    name: string;
    slug: string;
    origin: string;
    compostability: string;
    description: string;
  }>({
    name: "",
    slug: "",
    origin: "",
    compostability: "",
    description: "",
  });

  // Product Form State
  const [productFormData, setProductFormData] = useState<{
    name: string;
    category: string;
    material: string;
    selected_materials: string[];
    custom_materials_str: string;
    description: string;
    base_price: number;
    moq: number;
    stock_status: StockStatus;
    lead_time: string;
    certifications_str: string;
    image_url: string;
  }>({
    name: "",
    category: "sustainable_bags",
    material: "juco",
    selected_materials: ["Juco", "Jute", "Organic Cotton"],
    custom_materials_str: "",
    description: "",
    base_price: 4.5,
    moq: 500,
    stock_status: "in_stock",
    lead_time: "Ready to Ship (Sydney Hub) / 10-14 days custom print",
    certifications_str: "AS 5810, AS 4736, Sedex Audited",
    image_url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
  });

  // Inline Quick Add toggle inside product form
  const [showInlineAddCategory, setShowInlineAddCategory] = useState(false);
  const [inlineNewCategoryName, setInlineNewCategoryName] = useState("");
  const [showInlineAddMaterial, setShowInlineAddMaterial] = useState(false);
  const [inlineNewMaterialName, setInlineNewMaterialName] = useState("");

  // Hydrate registries on mount
  useEffect(() => {
    setProducts(getPlatformProducts());
    setCategories(getPlatformCategories());
    setMaterials(getPlatformMaterials());
  }, []);

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 4000);
  };

  // ---------------------------------------------------------------------------
  // PRODUCT HANDLERS
  // ---------------------------------------------------------------------------
  const handleStartEditProduct = (product: Product) => {
    setEditingProduct(product);
    const existingMaterials = product.available_materials || [product.material];
    setProductFormData({
      name: product.name,
      category: product.category,
      material: product.material,
      selected_materials: existingMaterials,
      custom_materials_str: "",
      description: product.description,
      base_price: product.base_price,
      moq: product.moq,
      stock_status: product.stock_status,
      lead_time: product.lead_time || "Ready to Ship (Sydney)",
      certifications_str: (product.certifications || []).join(", "),
      image_url: product.image_url || "",
    });
    setIsAddingNewProduct(false);
    setShowInlineAddCategory(false);
    setShowInlineAddMaterial(false);
  };

  const handleStartAddProduct = () => {
    setIsAddingNewProduct(true);
    setEditingProduct(null);
    setProductFormData({
      name: "",
      category: categories[0]?.slug || "sustainable_bags",
      material: materials[0]?.slug || "juco",
      selected_materials: [materials[0]?.name || "Juco Blend"],
      custom_materials_str: "",
      description: "",
      base_price: 3.5,
      moq: 500,
      stock_status: "in_stock",
      lead_time: "Ready to Ship (Sydney Hub) / 10-14 days custom print",
      certifications_str: "AS 5810, Sedex SMETA Audited",
      image_url: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    });
    setShowInlineAddCategory(false);
    setShowInlineAddMaterial(false);
  };

  const handleToggleMaterialOption = (matName: string) => {
    setProductFormData((prev) => {
      const exists = prev.selected_materials.includes(matName);
      if (exists) {
        return {
          ...prev,
          selected_materials: prev.selected_materials.filter((m) => m !== matName),
        };
      } else {
        return {
          ...prev,
          selected_materials: [...prev.selected_materials, matName],
        };
      }
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    // Combine selected materials + any custom materials entered in string
    const customList = productFormData.custom_materials_str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const mergedMaterials = Array.from(
      new Set([...productFormData.selected_materials, ...customList])
    );

    const parsedCerts = productFormData.certifications_str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingProduct) {
      const updatedProducts = products.map((p) =>
        p.id === editingProduct.id
          ? {
              ...p,
              name: productFormData.name,
              category: productFormData.category,
              material: productFormData.material,
              available_materials: mergedMaterials.length > 0 ? mergedMaterials : [productFormData.material],
              description: productFormData.description,
              base_price: productFormData.base_price,
              moq: productFormData.moq,
              stock_status: productFormData.stock_status,
              lead_time: productFormData.lead_time,
              certifications: parsedCerts,
              image_url: productFormData.image_url,
            }
          : p
      );
      setProducts(updatedProducts);
      savePlatformProducts(updatedProducts);
      setEditingProduct(null);
      showNotification(`Product "${productFormData.name}" updated successfully.`);
    } else if (isAddingNewProduct) {
      const newId = "prod-" + Math.random().toString(36).substring(2, 9);
      const newProduct: Product = {
        id: newId,
        name: productFormData.name,
        category: productFormData.category,
        material: productFormData.material,
        available_materials: mergedMaterials.length > 0 ? mergedMaterials : [productFormData.material],
        description: productFormData.description,
        base_price: productFormData.base_price,
        moq: productFormData.moq,
        stock_status: productFormData.stock_status,
        lead_time: productFormData.lead_time,
        certifications: parsedCerts,
        image_url: productFormData.image_url,
        is_active: true,
        bulk_pricing_tiers: [
          { id: `${newId}-t1`, product_id: newId, min_qty: productFormData.moq, max_qty: productFormData.moq * 2 - 1, price_per_unit: productFormData.base_price },
          { id: `${newId}-t2`, product_id: newId, min_qty: productFormData.moq * 2, max_qty: productFormData.moq * 5 - 1, price_per_unit: Number((productFormData.base_price * 0.88).toFixed(2)) },
          { id: `${newId}-t3`, product_id: newId, min_qty: productFormData.moq * 5, max_qty: null, price_per_unit: Number((productFormData.base_price * 0.78).toFixed(2)) },
        ],
      };
      const updatedProducts = [newProduct, ...products];
      setProducts(updatedProducts);
      savePlatformProducts(updatedProducts);
      setIsAddingNewProduct(false);
      showNotification(`New product "${productFormData.name}" published to wholesale catalog.`);
    }
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from the active wholesale catalog?`)) {
      const updatedProducts = products.filter((p) => p.id !== id);
      setProducts(updatedProducts);
      savePlatformProducts(updatedProducts);
      showNotification(`Product "${name}" removed.`);
    }
  };

  // ---------------------------------------------------------------------------
  // INLINE CATEGORY & MATERIAL CREATION (From inside the Product Form)
  // ---------------------------------------------------------------------------
  const handleCreateInlineCategory = () => {
    if (!inlineNewCategoryName.trim()) return;
    const slug = inlineNewCategoryName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const newCat: CategoryDefinition = {
      id: "cat-" + Math.random().toString(36).substring(2, 7),
      name: inlineNewCategoryName.trim(),
      slug: slug,
      description: `Wholesale category for ${inlineNewCategoryName.trim()}`,
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    savePlatformCategories(updated);
    setProductFormData((prev) => ({ ...prev, category: slug }));
    setInlineNewCategoryName("");
    setShowInlineAddCategory(false);
    showNotification(`Category "${newCat.name}" created and assigned.`);
  };

  const handleCreateInlineMaterial = () => {
    if (!inlineNewMaterialName.trim()) return;
    const slug = inlineNewMaterialName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const newMat: MaterialDefinition = {
      id: "mat-" + Math.random().toString(36).substring(2, 7),
      name: inlineNewMaterialName.trim(),
      slug: slug,
      origin: "Renewable Plant Biomass",
      compostability: "100% Biodegradable",
      description: `Commercial grade ${inlineNewMaterialName.trim()} fiber.`,
    };
    const updated = [...materials, newMat];
    setMaterials(updated);
    savePlatformMaterials(updated);
    setProductFormData((prev) => ({
      ...prev,
      material: slug,
      selected_materials: [...prev.selected_materials, newMat.name],
    }));
    setInlineNewMaterialName("");
    setShowInlineAddMaterial(false);
    showNotification(`Material "${newMat.name}" created and assigned.`);
  };

  // ---------------------------------------------------------------------------
  // DEDICATED CATEGORY CRUD HANDLERS
  // ---------------------------------------------------------------------------
  const handleStartAddCategory = () => {
    setIsAddingNewCategory(true);
    setEditingCategory(null);
    setCategoryFormData({ name: "", slug: "", description: "" });
  };

  const handleStartEditCategory = (cat: CategoryDefinition) => {
    setEditingCategory(cat);
    setIsAddingNewCategory(false);
    setCategoryFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
    });
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = (categoryFormData.slug.trim() || categoryFormData.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_"));

    if (editingCategory) {
      const updated = categories.map((c) =>
        c.id === editingCategory.id
          ? {
              ...c,
              name: categoryFormData.name.trim(),
              slug: slug,
              description: categoryFormData.description.trim(),
            }
          : c
      );
      setCategories(updated);
      savePlatformCategories(updated);
      setEditingCategory(null);
      showNotification(`Category "${categoryFormData.name}" updated.`);
    } else if (isAddingNewCategory) {
      const newCat: CategoryDefinition = {
        id: "cat-" + Math.random().toString(36).substring(2, 8),
        name: categoryFormData.name.trim(),
        slug: slug,
        description: categoryFormData.description.trim(),
      };
      const updated = [...categories, newCat];
      setCategories(updated);
      savePlatformCategories(updated);
      setIsAddingNewCategory(false);
      showNotification(`Category "${newCat.name}" added to taxonomy.`);
    }
  };

  const handleDeleteCategory = (cat: CategoryDefinition) => {
    const productsInCat = products.filter((p) => p.category === cat.slug);
    if (productsInCat.length > 0) {
      alert(`Cannot delete category "${cat.name}" because ${productsInCat.length} products are currently assigned to it. Please reassign those products first.`);
      return;
    }
    if (confirm(`Are you sure you want to delete category "${cat.name}"?`)) {
      const updated = categories.filter((c) => c.id !== cat.id);
      setCategories(updated);
      savePlatformCategories(updated);
      showNotification(`Category "${cat.name}" deleted.`);
    }
  };

  // ---------------------------------------------------------------------------
  // DEDICATED MATERIAL CRUD HANDLERS
  // ---------------------------------------------------------------------------
  const handleStartAddMaterial = () => {
    setIsAddingNewMaterial(true);
    setEditingMaterial(null);
    setMaterialFormData({
      name: "",
      slug: "",
      origin: "",
      compostability: "",
      description: "",
    });
  };

  const handleStartEditMaterial = (mat: MaterialDefinition) => {
    setEditingMaterial(mat);
    setIsAddingNewMaterial(false);
    setMaterialFormData({
      name: mat.name,
      slug: mat.slug,
      origin: mat.origin || "",
      compostability: mat.compostability || "",
      description: mat.description || "",
    });
  };

  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = (materialFormData.slug.trim() || materialFormData.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_"));

    if (editingMaterial) {
      const updated = materials.map((m) =>
        m.id === editingMaterial.id
          ? {
              ...m,
              name: materialFormData.name.trim(),
              slug: slug,
              origin: materialFormData.origin.trim(),
              compostability: materialFormData.compostability.trim(),
              description: materialFormData.description.trim(),
            }
          : m
      );
      setMaterials(updated);
      savePlatformMaterials(updated);
      setEditingMaterial(null);
      showNotification(`Material "${materialFormData.name}" updated.`);
    } else if (isAddingNewMaterial) {
      const newMat: MaterialDefinition = {
        id: "mat-" + Math.random().toString(36).substring(2, 8),
        name: materialFormData.name.trim(),
        slug: slug,
        origin: materialFormData.origin.trim() || "Natural Biomass",
        compostability: materialFormData.compostability.trim() || "100% Biodegradable",
        description: materialFormData.description.trim(),
      };
      const updated = [...materials, newMat];
      setMaterials(updated);
      savePlatformMaterials(updated);
      setIsAddingNewMaterial(false);
      showNotification(`Material type "${newMat.name}" added to library.`);
    }
  };

  const handleDeleteMaterial = (mat: MaterialDefinition) => {
    const productsUsingMat = products.filter((p) => p.material === mat.slug);
    if (productsUsingMat.length > 0) {
      alert(`Cannot delete material "${mat.name}" because ${productsUsingMat.length} products currently use it as their primary material.`);
      return;
    }
    if (confirm(`Are you sure you want to delete material type "${mat.name}"?`)) {
      const updated = materials.filter((m) => m.id !== mat.id);
      setMaterials(updated);
      savePlatformMaterials(updated);
      showNotification(`Material type "${mat.name}" deleted.`);
    }
  };

  const handleResetCatalog = () => {
    if (confirm("Reset wholesale catalog to factory seed default (26 products, 3 categories, 10 materials)? Any custom additions will be restored.")) {
      const defaults = resetPlatformProducts();
      setProducts(defaults);
      setCategories(INITIAL_CATEGORIES);
      setMaterials(INITIAL_MATERIALS);
      showNotification("Platform restored to default baseline specifications.");
    }
  };

  // Filter products by category and search
  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      const matchMat = (p.available_materials || []).some((m) => m.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchMat) return false;
    }
    return true;
  });

  // Admin Product Table Pagination State
  const [adminPage, setAdminPage] = useState<number>(1);
  const adminPageSize = 8;

  useEffect(() => {
    setAdminPage(1);
  }, [selectedCategory, searchQuery]);

  const totalAdminProducts = filteredProducts.length;
  const totalAdminPages = Math.max(1, Math.ceil(totalAdminProducts / adminPageSize));
  const safeAdminPage = Math.min(Math.max(1, adminPage), totalAdminPages);
  const startAdminIdx = (safeAdminPage - 1) * adminPageSize;
  const paginatedAdminProducts = filteredProducts.slice(startAdminIdx, startAdminIdx + adminPageSize);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#114C4A] transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Command Center</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
            Catalog, Category & Material Management
          </h1>
          <p className="text-xs text-stone-500">
            Configure product inventory, define category taxonomy, and manage raw biomass material specifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleResetCatalog} variant="outline" size="sm" className="text-xs">
            <RotateCcw className="w-3.5 h-3.5 mr-1 text-stone-500" />
            <span>Reset Baseline</span>
          </Button>

          {activeTab === "products" && (
            <Button onClick={handleStartAddProduct} size="sm" className="text-xs shadow-md">
              <Plus className="w-4 h-4 mr-1" />
              <span>Add New Product</span>
            </Button>
          )}

          {activeTab === "categories" && (
            <Button onClick={handleStartAddCategory} size="sm" className="text-xs shadow-md">
              <Plus className="w-4 h-4 mr-1" />
              <span>Add New Category</span>
            </Button>
          )}

          {activeTab === "materials" && (
            <Button onClick={handleStartAddMaterial} size="sm" className="text-xs shadow-md">
              <Plus className="w-4 h-4 mr-1" />
              <span>Add New Material</span>
            </Button>
          )}
        </div>
      </div>

      {/* Real-time Notification Banner */}
      {notificationMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-sm animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* Main Mode Navigation Tabs */}
      <div className="border-b border-stone-200">
        <div className="flex space-x-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab("products")}
            className={`pb-3.5 flex items-center gap-2 transition border-b-2 ${
              activeTab === "products"
                ? "border-[#114C4A] text-[#114C4A]"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Wholesale Products ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("categories")}
            className={`pb-3.5 flex items-center gap-2 transition border-b-2 ${
              activeTab === "categories"
                ? "border-[#114C4A] text-[#114C4A]"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            <FolderTree className="w-4 h-4" />
            <span>Category Taxonomy ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("materials")}
            className={`pb-3.5 flex items-center gap-2 transition border-b-2 ${
              activeTab === "materials"
                ? "border-[#114C4A] text-[#114C4A]"
                : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            <Leaf className="w-4 h-4" />
            <span>Material Types Library ({materials.length})</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: WHOLESALE PRODUCTS                                            */}
      {/* ===================================================================== */}
      {activeTab === "products" && (
        <div className="space-y-6">
          {/* Category Filter Pills & Search */}
          <div className="glass-card p-4 rounded-2xl border border-stone-200 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === "all"
                    ? "bg-[#114C4A] text-white shadow-xs"
                    : "bg-white text-stone-600 hover:bg-stone-100 border border-stone-200"
                }`}
              >
                All Products ({products.length})
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.category === cat.slug).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      selectedCategory === cat.slug
                        ? "bg-[#114C4A] text-white shadow-xs"
                        : "bg-white text-stone-600 hover:bg-stone-100 border border-stone-200"
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[260px]">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search catalog by title, material..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-full bg-white border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>
          </div>

          {/* Products Table */}
          <div className="glass-card rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700">
                <thead className="bg-stone-100/80 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
                  <tr>
                    <th className="py-3.5 px-4">Item & Specifications</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Primary Material</th>
                    <th className="py-3.5 px-4">Base Unit Price</th>
                    <th className="py-3.5 px-4">Factory MOQ</th>
                    <th className="py-3.5 px-4">Stock Status</th>
                    <th className="py-3.5 px-4">Volume Tiers</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginatedAdminProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-stone-50/80 transition">
                      <td className="py-3.5 px-4 max-w-sm">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                            {prod.image_url ? (
                              <Image src={prod.image_url} alt={prod.name} fill className="object-cover" />
                            ) : (
                              <Layers className="w-5 h-5 text-stone-400 m-auto mt-3.5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <strong className="block text-stone-900 font-bold truncate">{prod.name}</strong>
                            <span className="text-[10px] text-stone-500 line-clamp-1">
                              {prod.description}
                            </span>
                            {prod.available_materials && prod.available_materials.length > 0 && (
                              <span className="text-[10px] text-emerald-800 font-medium block mt-0.5">
                                Options: {prod.available_materials.join(", ")}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <CategoryBadge category={prod.category} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <MaterialBadge material={prod.material} />
                      </td>
                      <td className="py-3.5 px-4 font-display font-bold text-[#114C4A] whitespace-nowrap">
                        {formatCurrency(prod.base_price)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-stone-900 whitespace-nowrap">
                        {prod.moq.toLocaleString()} units
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StockBadge status={prod.stock_status} />
                      </td>
                      <td className="py-3.5 px-4 text-stone-500 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-stone-100 font-medium text-[11px]">
                          {prod.bulk_pricing_tiers?.length || 0} Tiers
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleStartEditProduct(prod)}
                            className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-200/80 transition"
                            title="Edit Product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id, prod.name)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 transition"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredProducts.length === 0 && (
              <div className="py-12 text-center text-xs text-stone-500">
                No wholesale items match the filter query.
              </div>
            )}

            {/* Admin Table Pagination Controls */}
            {totalAdminPages > 1 && (
              <div className="p-4 bg-stone-50/80 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-600">
                <div>
                  Showing <strong>{totalAdminProducts === 0 ? 0 : startAdminIdx + 1}–{Math.min(startAdminIdx + adminPageSize, totalAdminProducts)}</strong> of <strong>{totalAdminProducts}</strong> catalog products
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAdminPage((p) => Math.max(1, p - 1))}
                    disabled={safeAdminPage <= 1}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition font-medium"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalAdminPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={`admin-p-${pageNum}`}
                        onClick={() => setAdminPage(pageNum)}
                        className={`min-w-[28px] h-7 px-2 rounded-lg text-xs font-bold transition ${
                          pageNum === safeAdminPage
                            ? "bg-[#114C4A] text-white shadow-xs"
                            : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setAdminPage((p) => Math.min(totalAdminPages, p + 1))}
                    disabled={safeAdminPage >= totalAdminPages}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-30 disabled:cursor-not-allowed transition font-medium"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: CATEGORY TAXONOMY MANAGER                                      */}
      {/* ===================================================================== */}
      {activeTab === "categories" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-stone-900">
                Active Category Taxonomy
              </h2>
              <p className="text-xs text-stone-500">
                Manage, add, and organize product categories. When you add a new category, it immediately becomes selectable in the product catalog and buyer storefront.
              </p>
            </div>
            <Button onClick={handleStartAddCategory} size="sm" className="text-xs shadow-md">
              <Plus className="w-4 h-4 mr-1" />
              <span>Create New Category</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.slug).length;
              return (
                <Card key={cat.id} className="p-6 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#114C4A] flex items-center justify-center font-bold text-sm">
                        <FolderTree className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                        {count} Products
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-stone-900">
                        {cat.name}
                      </h3>
                      <span className="font-mono text-[10px] text-stone-400 block mt-0.5">
                        slug: {cat.slug}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 line-clamp-3">
                      {cat.description || "Commercial sustainable wholesale product collection."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <CategoryBadge category={cat.slug} />
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleStartEditCategory(cat)}
                        className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100 transition"
                        title="Edit Category"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: MATERIAL TYPES LIBRARY                                         */}
      {/* ===================================================================== */}
      {activeTab === "materials" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-stone-900">
                Raw Biomass Material Specifications
              </h2>
              <p className="text-xs text-stone-500">
                Define renewable plant materials, biomass origins, and Australian compostability ratings for wholesale specifications.
              </p>
            </div>
            <Button onClick={handleStartAddMaterial} size="sm" className="text-xs shadow-md">
              <Plus className="w-4 h-4 mr-1" />
              <span>Add New Material Type</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {materials.map((mat) => {
              const count = products.filter((p) => p.material === mat.slug).length;
              return (
                <Card key={mat.id} className="p-6 rounded-2xl border border-stone-200 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <MaterialBadge material={mat.slug} />
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                        {count} Products
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-base font-bold text-stone-900">
                        {mat.name}
                      </h3>
                      <span className="font-mono text-[10px] text-stone-400 block mt-0.5">
                        slug: {mat.slug}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-stone-600">
                      <div>
                        <strong className="text-stone-900">Origin:</strong> {mat.origin || "Sustainable Plant Biomass"}
                      </div>
                      <div>
                        <strong className="text-stone-900">Compostability:</strong> {mat.compostability || "100% Biodegradable"}
                      </div>
                      <p className="text-[11px] text-stone-500 pt-1 line-clamp-2">
                        {mat.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => handleStartEditMaterial(mat)}
                      className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100 transition"
                      title="Edit Material"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteMaterial(mat)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                      title="Delete Material"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT PRODUCT                                           */}
      {/* ===================================================================== */}
      {(editingProduct || isAddingNewProduct) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-panel bg-white/95 rounded-3xl border border-stone-200 max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl my-8">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-stone-900">
                  {isAddingNewProduct ? "Add New Sustainable Product" : "Edit Wholesale Product Listing"}
                </h3>
                <span className="text-xs text-stone-500">
                  Specify details, choose managed category, and select available material options.
                </span>
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsAddingNewProduct(false);
                }}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={productFormData.name}
                  onChange={(e) => setProductFormData({ ...productFormData, name: e.target.value })}
                  placeholder="e.g. Organic Cotton Drawstring Pouches"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              {/* Dynamic Category Selector with Inline Quick-Add */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-stone-700 font-semibold">Product Category</label>
                  <button
                    type="button"
                    onClick={() => setShowInlineAddCategory(!showInlineAddCategory)}
                    className="text-[11px] text-[#114C4A] font-bold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{showInlineAddCategory ? "Close" : "Create New Category"}</span>
                  </button>
                </div>

                {showInlineAddCategory && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 mb-2 animate-fade-in">
                    <input
                      type="text"
                      placeholder="New category name (e.g. Recycled Kraft Packaging)"
                      value={inlineNewCategoryName}
                      onChange={(e) => setInlineNewCategoryName(e.target.value)}
                      className="flex-1 p-2 text-xs rounded-lg bg-white border border-emerald-300 focus:outline-none"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleCreateInlineCategory}
                      className="text-xs shrink-0"
                    >
                      Save & Assign
                    </Button>
                  </div>
                )}

                <select
                  value={productFormData.category}
                  onChange={(e) => setProductFormData({ ...productFormData, category: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] bg-white font-medium"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Material Selector with Inline Quick-Add */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-stone-700 font-semibold">Primary Biomass Material</label>
                  <button
                    type="button"
                    onClick={() => setShowInlineAddMaterial(!showInlineAddMaterial)}
                    className="text-[11px] text-[#114C4A] font-bold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{showInlineAddMaterial ? "Close" : "Create New Material"}</span>
                  </button>
                </div>

                {showInlineAddMaterial && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 mb-2 animate-fade-in">
                    <input
                      type="text"
                      placeholder="New material type (e.g. Mushroom Mycelium)"
                      value={inlineNewMaterialName}
                      onChange={(e) => setInlineNewMaterialName(e.target.value)}
                      className="flex-1 p-2 text-xs rounded-lg bg-white border border-emerald-300 focus:outline-none"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleCreateInlineMaterial}
                      className="text-xs shrink-0"
                    >
                      Save & Assign
                    </Button>
                  </div>
                )}

                <select
                  value={productFormData.material}
                  onChange={(e) => setProductFormData({ ...productFormData, material: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] bg-white font-medium"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.slug}>
                      {m.name} — ({m.origin || "Plant Biomass"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Available Materials Multiple Mentions Selector */}
              <div className="space-y-2 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
                <label className="block text-stone-800 font-bold">
                  Available Material Options & Blends (Mentioned for this product)
                </label>
                <span className="text-[11px] text-stone-500 block">
                  Check which materials buyers can select when requesting custom manufacturing runs:
                </span>
                <div className="flex flex-wrap gap-2 pt-1">
                  {materials.map((mat) => {
                    const isChecked = productFormData.selected_materials.includes(mat.name);
                    return (
                      <button
                        type="button"
                        key={mat.id}
                        onClick={() => handleToggleMaterialOption(mat.name)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                          isChecked
                            ? "bg-[#114C4A] text-white shadow-xs"
                            : "bg-white text-stone-700 hover:bg-stone-100 border border-stone-200"
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-stone-400" />
                        )}
                        <span>{mat.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <input
                    type="text"
                    value={productFormData.custom_materials_str}
                    onChange={(e) => setProductFormData({ ...productFormData, custom_materials_str: e.target.value })}
                    placeholder="Other custom blends (e.g. 70% Jute / 30% Cotton blend)"
                    className="w-full p-2 text-xs rounded-lg bg-white border border-stone-200 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Base Price (AUD / unit)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={productFormData.base_price}
                    onChange={(e) => setProductFormData({ ...productFormData, base_price: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>

                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Minimum Order Qty (MOQ)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={productFormData.moq}
                    onChange={(e) => setProductFormData({ ...productFormData, moq: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>

                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Warehouse Stock Status</label>
                  <select
                    value={productFormData.stock_status}
                    onChange={(e) => setProductFormData({ ...productFormData, stock_status: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] bg-white font-medium"
                  >
                    <option value="in_stock">In Stock (Sydney Hub)</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Product Description & Specs</label>
                <textarea
                  rows={3}
                  required
                  value={productFormData.description}
                  onChange={(e) => setProductFormData({ ...productFormData, description: e.target.value })}
                  placeholder="Commercial specifications, dimensions, GSM, and branding capability..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Fulfillment Lead Time</label>
                  <input
                    type="text"
                    value={productFormData.lead_time}
                    onChange={(e) => setProductFormData({ ...productFormData, lead_time: e.target.value })}
                    placeholder="e.g. Ready to Ship (Sydney) / 2 weeks custom"
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>

                <div>
                  <label className="block text-stone-700 font-semibold mb-1">Certifications (Comma-separated)</label>
                  <input
                    type="text"
                    value={productFormData.certifications_str}
                    onChange={(e) => setProductFormData({ ...productFormData, certifications_str: e.target.value })}
                    placeholder="e.g. AS 5810, AS 4736, Sedex Audited"
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Catalog Image URL</label>
                <input
                  type="url"
                  value={productFormData.image_url}
                  onChange={(e) => setProductFormData({ ...productFormData, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingProduct(null);
                    setIsAddingNewProduct(false);
                  }}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" size="md" className="text-xs">
                  <Save className="w-3.5 h-3.5 mr-1" />
                  <span>Save Wholesale Listing</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: ADD / EDIT CATEGORY                                          */}
      {/* ===================================================================== */}
      {(editingCategory || isAddingNewCategory) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel bg-white/95 rounded-3xl border border-stone-200 max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-stone-900">
                  {isAddingNewCategory ? "Create New Product Category" : "Edit Category Taxonomy"}
                </h3>
                <span className="text-xs text-stone-500">
                  Define category taxonomy for the wholesale storefront and management matrix.
                </span>
              </div>
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setIsAddingNewCategory(false);
                }}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Category Display Name</label>
                <input
                  type="text"
                  required
                  value={categoryFormData.name}
                  onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                  placeholder="e.g. Recycled Kraft Packaging"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">
                  Category Slug / Identifier (Optional, auto-generated)
                </label>
                <input
                  type="text"
                  value={categoryFormData.slug}
                  onChange={(e) => setCategoryFormData({ ...categoryFormData, slug: e.target.value })}
                  placeholder="e.g. recycled_kraft"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] font-mono"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Description & Scope</label>
                <textarea
                  rows={3}
                  value={categoryFormData.description}
                  onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                  placeholder="Describe the products in this category..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingCategory(null);
                    setIsAddingNewCategory(false);
                  }}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" size="md" className="text-xs">
                  <Save className="w-3.5 h-3.5 mr-1" />
                  <span>Save Category</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: ADD / EDIT MATERIAL                                          */}
      {/* ===================================================================== */}
      {(editingMaterial || isAddingNewMaterial) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel bg-white/95 rounded-3xl border border-stone-200 max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-stone-900">
                  {isAddingNewMaterial ? "Add Raw Biomass Material" : "Edit Material Specifications"}
                </h3>
                <span className="text-xs text-stone-500">
                  Define technical origin and Australian compostability ratings.
                </span>
              </div>
              <button
                onClick={() => {
                  setEditingMaterial(null);
                  setIsAddingNewMaterial(false);
                }}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterial} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Material Name</label>
                <input
                  type="text"
                  required
                  value={materialFormData.name}
                  onChange={(e) => setMaterialFormData({ ...materialFormData, name: e.target.value })}
                  placeholder="e.g. Mushroom Mycelium Bio-Foam"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">
                  Identifier / Slug (Optional)
                </label>
                <input
                  type="text"
                  value={materialFormData.slug}
                  onChange={(e) => setMaterialFormData({ ...materialFormData, slug: e.target.value })}
                  placeholder="e.g. mushroom_mycelium"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] font-mono"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Agricultural Biomass Origin</label>
                <input
                  type="text"
                  value={materialFormData.origin}
                  onChange={(e) => setMaterialFormData({ ...materialFormData, origin: e.target.value })}
                  placeholder="e.g. Fungal mycelium grown on agricultural hemp hurds"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Compostability / Environmental Rating</label>
                <input
                  type="text"
                  value={materialFormData.compostability}
                  onChange={(e) => setMaterialFormData({ ...materialFormData, compostability: e.target.value })}
                  placeholder="e.g. 100% Home Compostable in 30 days (AS 5810)"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Technical Specs & Description</label>
                <textarea
                  rows={2}
                  value={materialFormData.description}
                  onChange={(e) => setMaterialFormData({ ...materialFormData, description: e.target.value })}
                  placeholder="Tensile strength, water tolerance, thermal properties..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setEditingMaterial(null);
                    setIsAddingNewMaterial(false);
                  }}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button type="submit" size="md" className="text-xs">
                  <Save className="w-3.5 h-3.5 mr-1" />
                  <span>Save Material</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
