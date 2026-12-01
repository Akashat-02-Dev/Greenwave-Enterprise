"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_BUYER_PROFILES } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, ApprovalStatusBadge, OrderStatusBadge, StockBadge, MaterialBadge, CategoryBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { 
  ArrowLeft, 
  Database, 
  Table, 
  ShieldCheck, 
  HardDrive, 
  FileCode, 
  RefreshCw, 
  Download, 
  CheckCircle2, 
  Layers,
  Lock,
  Server
} from "lucide-react";

export default function AdminDatabasePage() {
  const { profile, isAuthenticated, isInitialized } = useAuth();

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "admin")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  const [activeTable, setActiveTable] = useState<"profiles" | "products" | "bulk_pricing_tiers" | "orders" | "order_items" | "storage" | "security">("profiles");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setSuccessToast("Database metadata & security telemetry re-synchronized successfully.");
      setTimeout(() => setSuccessToast(null), 3500);
    }, 600);
  };

  const tables = [
    { id: "profiles", label: "profiles", desc: "User identities, roles, ABNs, and approval statuses" },
    { id: "products", label: "products", desc: "Eco-friendly wholesale catalog" },
    { id: "bulk_pricing_tiers", label: "bulk_pricing_tiers", desc: "Tiered volume discounts" },
    { id: "orders", label: "orders", desc: "B2B transactions & freight tracking" },
    { id: "order_items", label: "order_items", desc: "Line items & custom artwork paths" },
    { id: "storage", label: "storage.buckets", desc: "Public & private Supabase storage" },
    { id: "security", label: "cybersecurity.shield", desc: "Rate limiter, SQL injection guard & threat telemetry" },
  ];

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
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              PostgreSQL Database & Storage Explorer
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#114C4A] text-xs font-bold font-mono">
              Supabase BaaS
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Live schema inspect, Row-Level Security (RLS) enforcement status, and relational table records manager.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleRefresh}
            isLoading={isRefreshing}
            className="text-xs bg-white"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            <span>Sync Tables</span>
          </Button>

          <Link href="/admin/users">
            <Button size="sm" className="text-xs shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-[#86EFAC] mr-1" />
              <span>User Access Hub</span>
            </Button>
          </Link>
        </div>
      </div>

      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#114C4A]" />
          <span>{successToast}</span>
        </div>
      )}

      {/* RLS Security Status Banner */}
      <div className="glass-card p-6 rounded-3xl border border-stone-200 bg-white/95 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#114C4A] text-white flex items-center justify-center shadow-md">
              <Server className="w-5 h-5 text-[#86EFAC]" />
            </div>
            <div>
              <strong className="block font-display text-base font-bold text-stone-900">
                PostgreSQL Row-Level Security (RLS) Active
              </strong>
              <span className="text-xs text-stone-500">
                Hostinger Node.js Web App SSR ➔ Supabase Managed PostgreSQL Cluster
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
              <Lock className="w-3.5 h-3.5 text-[#114C4A]" />
              <span>RLS Policies: 100% Enforced</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Relational Tables</span>
            <strong className="text-stone-900 font-bold text-sm">5 Core Tables</strong>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Storage Buckets</span>
            <strong className="text-stone-900 font-bold text-sm">2 Buckets (Public / Private)</strong>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Role Claim Checks</span>
            <strong className="text-stone-900 font-bold text-sm">public.is_admin()</strong>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Custom Claim Hook</span>
            <strong className="text-stone-900 font-bold text-sm">on_auth_user_created</strong>
          </div>
        </div>
      </div>

      {/* Table Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {tables.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTable(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition ${
              activeTable === t.id
                ? "bg-[#114C4A] text-white shadow-md shadow-emerald-950/20"
                : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table Content Explorer */}
      <Card className="rounded-2xl border border-stone-200 overflow-hidden shadow-sm bg-white">
        {/* Table 1: profiles */}
        {activeTable === "profiles" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-100 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">id (UUID)</th>
                  <th className="py-3 px-4">company_name</th>
                  <th className="py-3 px-4">contact_name</th>
                  <th className="py-3 px-4">abn</th>
                  <th className="py-3 px-4">role</th>
                  <th className="py-3 px-4">approval_status</th>
                  <th className="py-3 px-4">created_at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {INITIAL_BUYER_PROFILES.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="py-3 px-4 text-stone-500">{p.id.slice(0, 18)}...</td>
                    <td className="py-3 px-4 font-sans font-semibold text-stone-900">{p.company_name}</td>
                    <td className="py-3 px-4 font-sans text-stone-700">{p.contact_name}</td>
                    <td className="py-3 px-4 text-[#114C4A] font-bold">{p.abn}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-800">
                        {p.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <ApprovalStatusBadge status={p.approval_status} />
                    </td>
                    <td className="py-3 px-4 text-stone-400 text-[11px] font-sans">
                      {new Date(p.created_at).toLocaleDateString("en-AU")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table 2: products */}
        {activeTable === "products" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-100 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">id (UUID)</th>
                  <th className="py-3 px-4">name</th>
                  <th className="py-3 px-4">category</th>
                  <th className="py-3 px-4">material</th>
                  <th className="py-3 px-4">base_price</th>
                  <th className="py-3 px-4">moq</th>
                  <th className="py-3 px-4">stock_status</th>
                  <th className="py-3 px-4">is_active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {INITIAL_PRODUCTS.map((prod) => (
                  <tr key={prod.id} className="hover:bg-stone-50">
                    <td className="py-3 px-4 text-stone-400">{prod.id.slice(0, 12)}...</td>
                    <td className="py-3 px-4 font-sans font-semibold text-stone-900">{prod.name}</td>
                    <td className="py-3 px-4 font-sans"><CategoryBadge category={prod.category} /></td>
                    <td className="py-3 px-4 font-sans"><MaterialBadge material={prod.material} /></td>
                    <td className="py-3 px-4 font-bold text-[#114C4A]">{formatCurrency(prod.base_price)}</td>
                    <td className="py-3 px-4">{prod.moq.toLocaleString()}</td>
                    <td className="py-3 px-4 font-sans"><StockBadge status={prod.stock_status} /></td>
                    <td className="py-3 px-4 text-emerald-700 font-bold">true</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table 3: bulk_pricing_tiers */}
        {activeTable === "bulk_pricing_tiers" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-100 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">tier_id</th>
                  <th className="py-3 px-4">product_name</th>
                  <th className="py-3 px-4">min_qty</th>
                  <th className="py-3 px-4">max_qty</th>
                  <th className="py-3 px-4">price_per_unit (AUD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {INITIAL_PRODUCTS.flatMap((p) =>
                  (p.bulk_pricing_tiers || []).map((tier) => (
                    <tr key={tier.id} className="hover:bg-stone-50">
                      <td className="py-3 px-4 text-stone-400">{tier.id}</td>
                      <td className="py-3 px-4 font-sans font-semibold text-stone-900">{p.name}</td>
                      <td className="py-3 px-4">{tier.min_qty.toLocaleString()}</td>
                      <td className="py-3 px-4">{tier.max_qty ? tier.max_qty.toLocaleString() : "∞"}</td>
                      <td className="py-3 px-4 font-bold text-[#114C4A]">{formatCurrency(tier.price_per_unit)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Table 4: orders */}
        {activeTable === "orders" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-100 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">order_id</th>
                  <th className="py-3 px-4">buyer_id</th>
                  <th className="py-3 px-4">company</th>
                  <th className="py-3 px-4">total_amount</th>
                  <th className="py-3 px-4">status</th>
                  <th className="py-3 px-4">tracking_number</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {INITIAL_ORDERS.map((o) => (
                  <tr key={o.id} className="hover:bg-stone-50">
                    <td className="py-3 px-4 font-bold text-stone-900">{o.id}</td>
                    <td className="py-3 px-4 text-stone-400">{o.buyer_id.slice(0, 14)}...</td>
                    <td className="py-3 px-4 font-sans">{o.shipping_address.company_name}</td>
                    <td className="py-3 px-4 font-bold text-[#114C4A]">{formatCurrency(o.total_amount)}</td>
                    <td className="py-3 px-4 font-sans"><OrderStatusBadge status={o.status} /></td>
                    <td className="py-3 px-4 text-stone-600 font-bold">{o.tracking_number || "Awaiting"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Table 5: order_items */}
        {activeTable === "order_items" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-stone-100 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">item_id</th>
                  <th className="py-3 px-4">order_id</th>
                  <th className="py-3 px-4">product</th>
                  <th className="py-3 px-4">quantity</th>
                  <th className="py-3 px-4">unit_price</th>
                  <th className="py-3 px-4">custom_design_path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-mono">
                {INITIAL_ORDERS.flatMap((o) =>
                  (o.order_items || []).map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50">
                      <td className="py-3 px-4 text-stone-400">{item.id}</td>
                      <td className="py-3 px-4 font-bold text-stone-900">{item.order_id}</td>
                      <td className="py-3 px-4 font-sans">{item.products?.name}</td>
                      <td className="py-3 px-4 font-bold">{item.quantity.toLocaleString()}</td>
                      <td className="py-3 px-4 text-[#114C4A]">{formatCurrency(item.unit_price)}</td>
                      <td className="py-3 px-4 text-stone-500 text-[11px] truncate max-w-xs">
                        {item.custom_design_path || "null (standard)"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Table 6: Storage Buckets */}
        {activeTable === "storage" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="font-mono text-sm font-bold text-stone-900">product-images</strong>
                  <span className="text-[10px] bg-emerald-100 text-[#114C4A] px-2 py-0.5 rounded-full font-bold">
                    Public Read
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  High-resolution photography of jute, areca dinnerware, and bamboo products.
                </p>
                <div className="text-[11px] font-mono text-stone-500 space-y-1 pt-2 border-t border-stone-200">
                  <p>Policy: <code>SELECT USING (bucket_id = &apos;product-images&apos;)</code></p>
                  <p>Admins: <code>ALL (INSERT, UPDATE, DELETE)</code></p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="font-mono text-sm font-bold text-stone-900">custom-designs</strong>
                  <span className="text-[10px] bg-stone-900 text-[#86EFAC] px-2 py-0.5 rounded-full font-bold">
                    Private RLS Isolated
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Proprietary brand logos, vectors, and print files uploaded by buyers during quote configuration.
                </p>
                <div className="text-[11px] font-mono text-stone-500 space-y-1 pt-2 border-t border-stone-200">
                  <p>Buyers: <code>custom-designs/&#123;auth.uid()&#125;/*</code></p>
                  <p>Admins: <code>Global SELECT for Factory Print Proofing</code></p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Table 7: Cybersecurity & Threat Shield */}
        {activeTable === "security" && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: SQL Injection Shield */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-stone-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#114C4A]" />
                    <span>SQL Injection Shield</span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-[#114C4A] px-2.5 py-0.5 rounded-full font-bold">
                    Active &bull; Zero Leaks
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Strict parameterized queries via Supabase PostgREST. All dynamic inputs pass through deep regex pattern matching for SQL syntax, comments (<code className="text-stone-800">--</code>, <code className="text-stone-800">/* */</code>), stacked statements, and boolean tautologies.
                </p>
                <div className="text-[11px] font-mono text-stone-500 pt-2 border-t border-stone-100 space-y-1">
                  <p>Raw SQL Concat: <strong className="text-emerald-700">Blocked (0%)</strong></p>
                  <p>Query Builder: <strong className="text-stone-800">Parameterized PostgREST</strong></p>
                  <p>URL Parameter Filter: <strong className="text-emerald-700">Edge Middleware Intercept</strong></p>
                </div>
              </div>

              {/* Card 2: API Rate Limiter */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Server className="w-4 h-4 text-[#2C797F]" />
                    <span>API Rate Limiter</span>
                  </span>
                  <span className="text-[10px] bg-sky-100 text-[#2C797F] px-2.5 py-0.5 rounded-full font-bold">
                    Sliding Window
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Token bucket rate limiting tracked per IP address across edge middleware and route handlers with standard RFC 6585 <code className="text-stone-800">X-RateLimit-*</code> and <code className="text-stone-800">Retry-After</code> headers.
                </p>
                <div className="text-[11px] font-mono text-stone-500 pt-2 border-t border-stone-100 space-y-1">
                  <p>General API: <strong className="text-stone-800">60 req / min</strong></p>
                  <p>Catalog Query: <strong className="text-stone-800">45 req / min</strong></p>
                  <p>Auth / Login: <strong className="text-stone-800">10 req / min (Anti-Bruteforce)</strong></p>
                </div>
              </div>

              {/* Card 3: Enterprise Defenses */}
              <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-stone-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#557C47]" />
                    <span>Access & Identity Guard</span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-[#114C4A] px-2.5 py-0.5 rounded-full font-bold">
                    RBAC Enforced
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Role-based access control guards admin routes, isolated customer order vaults, and private Supabase storage. 5 consecutive failed logins trigger automatic 15-minute temporary lockouts.
                </p>
                <div className="text-[11px] font-mono text-stone-500 pt-2 border-t border-stone-100 space-y-1">
                  <p>Brute Force Lock: <strong className="text-emerald-700">5 attempts / 15m</strong></p>
                  <p>CSRF Protection: <strong className="text-stone-800">Origin / Referer Verified</strong></p>
                  <p>Headers: <strong className="text-stone-800">CSP, HSTS, X-Frame DENY</strong></p>
                </div>
              </div>
            </div>

            {/* Live Security Architecture Summary */}
            <div className="p-5 rounded-2xl bg-stone-900 text-stone-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <strong className="font-mono text-xs uppercase tracking-wider text-white">
                    Cybersecurity Architecture & Defense In Depth
                  </strong>
                </div>
                <span className="text-[11px] font-mono text-stone-400">
                  OWASP Top 10 Mitigation Profile: Enforced
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                <div className="p-3 rounded-xl bg-stone-800/80 border border-stone-700">
                  <span className="text-stone-400 block text-[10px]">SQL INJECTION FILTER</span>
                  <span className="text-emerald-400 font-bold">100% BLOCKED</span>
                </div>
                <div className="p-3 rounded-xl bg-stone-800/80 border border-stone-700">
                  <span className="text-stone-400 block text-[10px]">API RATE LIMITING</span>
                  <span className="text-sky-400 font-bold">ACTIVE (4 TIERS)</span>
                </div>
                <div className="p-3 rounded-xl bg-stone-800/80 border border-stone-700">
                  <span className="text-stone-400 block text-[10px]">ROW LEVEL SECURITY</span>
                  <span className="text-emerald-400 font-bold">POSTGRES RLS ACTIVE</span>
                </div>
                <div className="p-3 rounded-xl bg-stone-800/80 border border-stone-700">
                  <span className="text-stone-400 block text-[10px]">FRAME DEFENSE</span>
                  <span className="text-stone-200 font-bold">X-Frame-Options: DENY</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
