"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from "@/lib/mockData";
import { Order } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { useQuote } from "@/lib/store/QuoteContext";
import { useRouter } from "next/navigation";
import { 
  Building2, 
  Package, 
  Clock, 
  Truck, 
  ArrowRight, 
  RotateCcw, 
  FileText, 
  Sparkles,
  ShieldCheck,
  ExternalLink,
  LogOut
} from "lucide-react";

export default function BuyerDashboardPage() {
  const router = useRouter();
  const { profile, isAuthenticated, isInitialized, logout } = useAuth();
  const { startQuote } = useQuote();

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "buyer")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  useEffect(() => {
    const sessionOrders = sessionStorage.getItem("greenwave_orders");
    if (sessionOrders) {
      try {
        const parsed = JSON.parse(sessionOrders);
        setOrders([...parsed, ...INITIAL_ORDERS]);
      } catch (e) {
        console.error("Error loading session orders", e);
      }
    }
  }, []);

  const activeOrders = orders.filter((o) => o.status !== "delivered");
  const completedOrders = orders.filter((o) => o.status === "delivered");

  const handleQuickReorder = (order: Order) => {
    const firstItem = order.order_items?.[0];
    if (firstItem && firstItem.products) {
      startQuote(firstItem.products, firstItem.quantity);
      router.push("/checkout/configure");
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Buyer Welcome & Company Profile Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#114C4A] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Australian B2B Account</span>
            </span>
            {profile?.approval_status === "pending" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
                <span>⏳ ABN Verification Pending</span>
              </span>
            ) : profile?.approval_status === "suspended" ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-900 text-xs font-bold border border-rose-300">
                <span>⛔ Suspended</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-300">
                <span>✓ Approved to Order</span>
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937] tracking-tight">
            {profile?.company_name || "Enterprise Wholesale Buyer"}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
            <span>Primary Contact: <strong>{profile?.contact_name || "Authorized Buyer"}</strong></span>
            <span>•</span>
            <span>ABN: <strong>{profile?.abn || "Pending"}</strong></span>
            <span>•</span>
            <span className={profile?.approval_status === "pending" ? "text-amber-700 font-semibold" : "text-emerald-700 font-semibold"}>
              Wholesale Purchasing: {profile?.approval_status === "pending" ? "Awaiting Admin Approval" : "Active (Net-30 Authorized)"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/catalog">
            <Button size="md" className="shadow-md">
              <span>Explore Wholesale Catalog</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
          <Button 
            size="md" 
            variant="outline" 
            onClick={() => logout("/")}
            className="border-stone-300 text-stone-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition"
          >
            <LogOut className="w-4 h-4 mr-1.5" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Pending Account Approval Banner */}
      {profile?.approval_status === "pending" && (
        <div className="p-5 rounded-2xl bg-amber-50/90 border-2 border-amber-300 text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="space-y-1">
            <strong className="block text-sm font-bold flex items-center gap-2 text-amber-900">
              <span>⏳ Wholesale Account Awaiting Greenwave Operations Review</span>
            </strong>
            <p className="text-xs text-amber-800 leading-relaxed max-w-2xl">
              Your Australian Business Number (ABN: <strong>{profile.abn}</strong>) has been logged in our system. You have full access to explore the catalog and build custom print quotes. Full purchase order authorization will be enabled once approved by an Operations Administrator.
            </p>
          </div>
          <div className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-xl bg-amber-200/80 border border-amber-400 text-amber-900">
            Queue Priority: Normal Review
          </div>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Active Production Runs</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <strong className="block font-display text-3xl font-black text-[#114C4A] mt-2">
            {activeOrders.length}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">In manufacturing or transit</span>
        </Card>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Total Sustainable Units</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <strong className="block font-display text-3xl font-black text-[#114C4A] mt-2">
            {orders.reduce((sum, o) => sum + (o.order_items?.[0]?.quantity || 0), 0).toLocaleString()}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Jute, Areca & Bamboo units</span>
        </Card>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Total Purchase Value</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <strong className="block font-display text-3xl font-black text-[#114C4A] mt-2">
            {formatCurrency(orders.reduce((sum, o) => sum + o.total_amount, 0))}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">AUD (Net-30 invoiced)</span>
        </Card>
      </div>

      {/* Active Orders Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Active Bulk Orders & Shipments
          </h2>
          <span className="text-xs text-stone-500">Live PostgreSQL RLS Isolation</span>
        </div>

        {activeOrders.length === 0 ? (
          <div className="glass-card text-center py-12 rounded-2xl border border-stone-200 space-y-2">
            <p className="text-stone-500 text-sm">No active bulk orders currently in flight.</p>
            <Link href="/catalog" className="text-xs font-bold text-[#114C4A] hover:underline">
              Browse Wholesale Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map((order) => {
              const item = order.order_items?.[0];
              return (
                <Card
                  key={order.id}
                  className="p-6 rounded-2xl border border-stone-200 hover:border-emerald-300 transition space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-3">
                      <strong className="font-display text-base font-bold text-stone-900">
                        {order.id}
                      </strong>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <span className="text-xs text-stone-500">
                      Placed: {new Date(order.created_at).toLocaleDateString("en-AU", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-stone-400 block font-medium">Product Listing:</span>
                      <strong className="text-stone-900 block mt-0.5">
                        {item?.products?.name || "Eco-friendly Wholesale Item"}
                      </strong>
                      <span className="text-stone-500">{item?.quantity.toLocaleString()} units</span>
                    </div>

                    <div>
                      <span className="text-stone-400 block font-medium">Australian Freight Tracking:</span>
                      {order.tracking_number ? (
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[#114C4A] mt-0.5">
                          <Truck className="w-3.5 h-3.5" />
                          <span>{order.tracking_number}</span>
                        </span>
                      ) : (
                        <span className="text-stone-400">Assigning carrier...</span>
                      )}
                    </div>

                    <div>
                      <span className="text-stone-400 block font-medium">PO Total (AUD):</span>
                      <strong className="font-display text-base font-bold text-[#114C4A] block mt-0.5">
                        {formatCurrency(order.total_amount)}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2 md:justify-end">
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#114C4A] text-white font-medium hover:bg-[#0C3E3B] transition text-xs shadow-sm"
                      >
                        <span>Live Tracking</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Orders & Quick Reorder Section */}
      <div className="space-y-4 pt-6">
        <h2 className="font-display text-xl font-bold text-stone-900">
          Order History & Quick Re-Order
        </h2>

        <div className="space-y-3">
          {completedOrders.map((order) => {
            const item = order.order_items?.[0];
            return (
              <Card
                key={order.id}
                className="p-5 rounded-2xl border border-stone-200/80 bg-white/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <strong className="font-bold text-stone-900">{order.id}</strong>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-stone-600">
                    {item?.products?.name} • {item?.quantity.toLocaleString()} units •{" "}
                    <strong>{formatCurrency(order.total_amount)} AUD</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href={`/dashboard/orders/${order.id}`}
                    className="text-xs text-stone-600 hover:text-stone-900 flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Invoice</span>
                  </Link>

                  <Button
                    onClick={() => handleQuickReorder(order)}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#114C4A]" />
                    <span>Quick Re-Order</span>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
