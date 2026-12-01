import React from "react";
import { cn } from "@/lib/utils";
import { ProductMaterial, ProductCategory, StockStatus, OrderStatus } from "@/types/database";

interface BadgeProps {
  children: React.ReactNode;
  variant?: 
    | "default" 
    | "success" 
    | "warning" 
    | "danger" 
    | "neutral"
    | "jute" 
    | "juco"
    | "cotton"
    | "canvas"
    | "hemp"
    | "hessian"
    | "vegetable_starch"
    | "areca" 
    | "bagasse"
    | "bamboo";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const variantStyles: Record<string, string> = {
    default: "bg-emerald-100 text-emerald-900 border-emerald-200",
    success: "bg-emerald-50 text-emerald-800 border-emerald-300",
    warning: "bg-amber-50 text-amber-900 border-amber-200",
    danger: "bg-rose-50 text-rose-900 border-rose-200",
    neutral: "bg-stone-100 text-stone-800 border-stone-200",
    jute: "bg-amber-100 text-amber-950 border-amber-300 font-semibold",
    juco: "bg-yellow-100 text-yellow-950 border-yellow-300 font-semibold",
    cotton: "bg-sky-100 text-sky-950 border-sky-300 font-semibold",
    canvas: "bg-stone-200 text-stone-900 border-stone-300 font-semibold",
    hemp: "bg-emerald-100 text-emerald-950 border-emerald-300 font-semibold",
    hessian: "bg-orange-100 text-orange-950 border-orange-300 font-semibold",
    vegetable_starch: "bg-teal-100 text-teal-950 border-teal-300 font-semibold",
    areca: "bg-emerald-100 text-emerald-900 border-emerald-300 font-semibold",
    bagasse: "bg-lime-100 text-lime-950 border-lime-300 font-semibold",
    bamboo: "bg-green-100 text-green-950 border-green-300 font-semibold",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border tracking-wide",
        variantStyles[variant] || variantStyles.default,
        className
      )}
    >
      {children}
    </span>
  );
}

export function MaterialBadge({ material }: { material: ProductMaterial }) {
  const labels: Record<string, string> = {
    jute: "100% Golden Jute",
    juco: "Juco Blend",
    cotton: "Organic Cotton",
    canvas: "Heavyweight Canvas",
    hemp: "Natural Hemp",
    hessian: "Hessian Burlap",
    vegetable_starch: "Vegetable Starch",
    areca: "Areca Palm Leaf",
    bagasse: "Sugarcane Bagasse",
    bamboo: "MOSO Bamboo",
    "Natural Hemp": "Natural Hemp",
    "100% Golden Jute": "100% Golden Jute",
    "Juco Blend": "Juco Blend",
    "Organic Cotton": "Organic Cotton",
    "Heavyweight Canvas": "Heavyweight Canvas",
  };

  const key = (material as string).toLowerCase().includes("hemp")
    ? "hemp"
    : (material as string).toLowerCase().includes("juco")
    ? "juco"
    : (material as string).toLowerCase().includes("cotton")
    ? "cotton"
    : (material as string).toLowerCase().includes("canvas")
    ? "canvas"
    : (material as string).toLowerCase().includes("hessian")
    ? "hessian"
    : (material as string).toLowerCase().includes("starch")
    ? "vegetable_starch"
    : (material as string).toLowerCase().includes("areca")
    ? "areca"
    : (material as string).toLowerCase().includes("bagasse")
    ? "bagasse"
    : (material as string).toLowerCase().includes("bamboo")
    ? "bamboo"
    : "jute";

  return <Badge variant={key as any}>{labels[material] || labels[key] || material}</Badge>;
}

export function CategoryBadge({ category }: { category: ProductCategory }) {
  const configs: Record<string, { label: string; className: string }> = {
    sustainable_bags: { label: "Sustainable Bags", className: "bg-amber-50 text-amber-900 border-amber-300" },
    biodegradable: { label: "Biodegradable Products", className: "bg-teal-50 text-teal-900 border-teal-300" },
    naturadine: { label: "NaturaDine Tableware", className: "bg-emerald-50 text-emerald-900 border-emerald-300" },
  };

  const key = (category as string).toLowerCase().includes("bag")
    ? "sustainable_bags"
    : (category as string).toLowerCase().includes("bio") || (category as string).toLowerCase().includes("starch")
    ? "biodegradable"
    : (category as string).toLowerCase().includes("natura") || (category as string).toLowerCase().includes("table")
    ? "naturadine"
    : "sustainable_bags";

  const cfg = configs[key] || { label: category, className: "bg-stone-100 text-stone-800 border-stone-200" };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border tracking-wide",
        cfg.className
      )}
    >
      {cfg.label}
    </span>
  );
}

export function StockBadge({ status }: { status: StockStatus }) {
  if (status === "in_stock") {
    return <Badge variant="success">In Stock (Sydney Hub)</Badge>;
  }
  if (status === "low_stock") {
    return <Badge variant="warning">Low Stock</Badge>;
  }
  return <Badge variant="danger">Backorder</Badge>;
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const configs: Record<OrderStatus, { label: string; variant: "warning" | "default" | "success" | "neutral" }> = {
    pending: { label: "Pending Review", variant: "warning" },
    manufacturing: { label: "In Manufacturing", variant: "default" },
    shipped: { label: "Dispatched & In Transit", variant: "success" },
    delivered: { label: "Delivered", variant: "neutral" },
  };

  const cfg = configs[status] || { label: status, variant: "neutral" };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function ApprovalStatusBadge({ status = "approved" }: { status?: import("@/types/database").BuyerApprovalStatus }) {
  if (status === "approved") {
    return <Badge variant="success">✓ Active Wholesale Approved</Badge>;
  }
  if (status === "pending") {
    return <Badge variant="warning">⏳ ABN Review Pending</Badge>;
  }
  if (status === "suspended") {
    return <Badge variant="danger">⛔ Account Suspended</Badge>;
  }
  return <Badge variant="danger">✕ Application Rejected</Badge>;
}
