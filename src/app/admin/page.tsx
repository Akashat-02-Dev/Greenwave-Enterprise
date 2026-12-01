"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { OrderStatusBadge, StockBadge, ApprovalStatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { 
  ShieldCheck, 
  Package, 
  Truck, 
  Layers, 
  ArrowRight, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Users, 
  UserCheck,
  Database,
  SlidersHorizontal,
  ExternalLink,
  Sparkles,
  LogOut
} from "lucide-react";

export default function AdminDashboardPage() {
  const { profile, isAuthenticated, isInitialized, refreshRegisteredBuyers, updateUserApprovalStatus, logout } = useAuth();
  const [registeredBuyers, setRegisteredBuyers] = useState<any[]>([]);

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "admin")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  useEffect(() => {
    if (isInitialized && isAuthenticated && profile?.role === "admin") {
      refreshRegisteredBuyers().then(setRegisteredBuyers);
    }
  }, [isInitialized, isAuthenticated, profile, refreshRegisteredBuyers]);

  const pendingBuyers = registeredBuyers.filter((u) => u.profile?.approval_status === "pending");
  const pendingOrders = INITIAL_ORDERS.filter((o) => o.status === "pending");
  const manufacturingOrders = INITIAL_ORDERS.filter((o) => o.status === "manufacturing");
  const lowStockProducts = INITIAL_PRODUCTS.filter((p) => p.stock_status === "low_stock");

  const handleQuickApprove = async (userId: string, companyName: string) => {
    await updateUserApprovalStatus(userId, "approved");
    const updated = await refreshRegisteredBuyers();
    setRegisteredBuyers(updated);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 text-[#86EFAC] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Operations & Logistics Command Center</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
            Greenwave Enterprise HQ Admin
          </h1>
          <p className="text-xs text-stone-500">
            Signed in as <strong>{profile?.contact_name || "Sarah Jenkins (Operations Director)"}</strong> • Full RLS bypass & ABN access control enabled
          </p>
        </div>

        {/* Quick Admin Actions */}
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/users">
            <Button size="sm" className="text-xs shadow-md bg-[#114C4A] hover:bg-[#0C3E3B]">
              <Users className="w-3.5 h-3.5 text-[#86EFAC]" />
              <span>Buyer Access ({pendingBuyers.length} Pending)</span>
            </Button>
          </Link>
          <Link href="/admin/orders">
            <Button size="sm" variant="secondary" className="text-xs">
              <Clock className="w-3.5 h-3.5 text-[#86EFAC]" />
              <span>Orders Hub</span>
            </Button>
          </Link>
          <Link href="/admin/catalog">
            <Button size="sm" variant="outline" className="text-xs">
              <Layers className="w-3.5 h-3.5 text-[#114C4A]" />
              <span>Catalog CRUD</span>
            </Button>
          </Link>
          <Link href="/admin/logistics">
            <Button size="sm" variant="outline" className="text-xs">
              <Truck className="w-3.5 h-3.5 text-[#114C4A]" />
              <span>Logistics</span>
            </Button>
          </Link>
          <Link href="/admin/database">
            <Button size="sm" variant="ghost" className="text-xs border border-stone-300">
              <Database className="w-3.5 h-3.5 text-stone-700" />
              <span>DB Inspector</span>
            </Button>
          </Link>
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => logout("/")}
            className="text-xs border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 transition"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* High-Level Executive Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link href="/admin/users" className="block group">
          <Card className={`p-6 rounded-2xl border transition ${
            pendingBuyers.length > 0 ? "border-amber-300 bg-amber-50/60 shadow-md" : "border-stone-200"
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold text-amber-900">Pending ABN Approvals</span>
              <div className="w-8 h-8 rounded-xl bg-amber-200 text-amber-950 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <strong className="block font-display text-3xl font-black text-amber-950 mt-2">
              {pendingBuyers.length}
            </strong>
            <span className="text-xs text-amber-800 mt-1 block flex items-center gap-1 font-semibold">
              <span>Review Buyer Applicants</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </Card>
        </Link>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Active Production</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <strong className="block font-display text-3xl font-black text-[#114C4A] mt-2">
            {manufacturingOrders.length}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Currently on factory pressing floor</span>
        </Card>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Pending Order Reviews</span>
            <div className="w-8 h-8 rounded-xl bg-stone-100 text-stone-900 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <strong className="block font-display text-3xl font-black text-stone-900 mt-2">
            {pendingOrders.length}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Awaiting print proof confirmation</span>
        </Card>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Low Stock Warnings</span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-900 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <strong className="block font-display text-3xl font-black text-rose-900 mt-2">
            {lowStockProducts.length}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Requires raw biomass replenishment</span>
        </Card>
      </div>

      {/* Pending Buyer Approvals Queue (If any pending) */}
      {pendingBuyers.length > 0 && (
        <div className="p-6 rounded-3xl bg-amber-50/80 border-2 border-amber-300 space-y-4 shadow-sm animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200 pb-3">
            <div>
              <strong className="font-display text-base font-bold text-amber-950 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-800" />
                <span>Urgent: {pendingBuyers.length} B2B Buyer Accounts Awaiting Authorization</span>
              </strong>
              <p className="text-xs text-amber-800 mt-0.5">
                These Australian enterprises have completed registration and cannot submit purchase orders until approved.
              </p>
            </div>
            <Link
              href="/admin/users"
              className="text-xs font-bold text-[#114C4A] underline shrink-0"
            >
              Open Full User Access Hub →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingBuyers.map((user) => (
              <div
                key={user.id}
                className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm font-bold text-stone-900">
                      {user.profile.company_name}
                    </strong>
                    <span className="font-mono text-xs font-semibold text-[#114C4A]">
                      ABN: {user.profile.abn}
                    </span>
                  </div>
                  <p className="text-stone-600">
                    Officer: <strong>{user.profile.contact_name}</strong> • Email: <span className="font-mono">{user.email}</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleQuickApprove(user.id, user.profile.company_name)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#114C4A] hover:bg-[#0C3E3B] text-white text-xs font-semibold shadow-sm transition"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#86EFAC]" />
                    <span>Approve Buyer Access Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Admin Subsections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Incoming Bulk Orders */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Active Bulk Orders Dispatch Queue
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#114C4A] hover:underline flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {INITIAL_ORDERS.map((order) => {
              const item = order.order_items?.[0];
              return (
                <Card
                  key={order.id}
                  className="p-5 rounded-2xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <strong className="font-bold text-stone-900">{order.id}</strong>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-stone-600 font-medium">
                      {order.shipping_address.company_name} • {item?.products?.name} (
                      {item?.quantity.toLocaleString()} units)
                    </p>
                    <span className="text-stone-400">
                      Tracking: {order.tracking_number || "Unassigned"}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <strong className="font-display text-base font-bold text-[#114C4A]">
                      {formatCurrency(order.total_amount)}
                    </strong>
                    <Link
                      href="/admin/orders"
                      className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition"
                    >
                      Process
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Low Stock & Inventory Alerts */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-lg font-bold text-stone-900">
              Inventory Readiness
            </h2>
            <Link
              href="/admin/catalog"
              className="text-xs font-bold text-[#114C4A] hover:underline"
            >
              Catalog CRUD
            </Link>
          </div>

          <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
            <div className="space-y-3">
              {INITIAL_PRODUCTS.slice(0, 6).map((prod) => (
                <div
                  key={prod.id}
                  className="p-3 rounded-xl bg-stone-50 border border-stone-200/60 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <strong className="block text-stone-900 line-clamp-1">{prod.name}</strong>
                    <span className="text-stone-500">MOQ: {prod.moq.toLocaleString()} units</span>
                  </div>
                  <StockBadge status={prod.stock_status} />
                </div>
              ))}
            </div>
            <Link
              href="/admin/catalog"
              className="block text-center text-xs font-bold text-[#114C4A] hover:underline pt-2 border-t border-stone-100"
            >
              View & Manage All {INITIAL_PRODUCTS.length} Catalog Products →
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
