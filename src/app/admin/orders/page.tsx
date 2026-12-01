"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { INITIAL_ORDERS } from "@/lib/mockData";
import { Order, OrderStatus } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  FileText, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Factory, 
  Sparkles, 
  ExternalLink,
  Download
} from "lucide-react";

export default function AdminOrdersPage() {
  const { profile, isAuthenticated, isInitialized } = useAuth();

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "admin")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter((o) => {
    if (filterStatus !== "all" && o.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = o.id.toLowerCase().includes(q);
      const matchCompany = o.shipping_address.company_name.toLowerCase().includes(q);
      const matchTrack = o.tracking_number?.toLowerCase().includes(q);
      if (!matchId && !matchCompany && !matchTrack) return false;
    }
    return true;
  });

  const handleUpdateStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = { ...o, status: newStatus };
          if (selectedOrder?.id === orderId) setSelectedOrder(updated);
          return updated;
        }
        return o;
      })
    );
  };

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
            B2B Bulk Orders Hub
          </h1>
          <p className="text-xs text-stone-500">
            Review incoming wholesale requests, download buyer design assets, and progress order lifecycle states.
          </p>
        </div>

        <div className="text-xs text-stone-600 bg-stone-100 px-3.5 py-2 rounded-full font-medium">
          Total Orders in Queue: <strong>{orders.length}</strong>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between text-xs">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "manufacturing", "shipped", "delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-full capitalize font-medium transition ${
                filterStatus === status
                  ? "bg-[#114C4A] text-white"
                  : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Order ID, Company, Tracking..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-full border border-stone-300 focus:outline-none focus:border-[#114C4A] text-xs"
          />
        </div>
      </div>

      {/* Orders Table Layout (Desktop) & Cards (Mobile) */}
      <div className="glass-card rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-100/80 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
              <tr>
                <th className="py-3.5 px-4">Order ID & Date</th>
                <th className="py-3.5 px-4">Enterprise Buyer & ABN</th>
                <th className="py-3.5 px-4">Product Line Item</th>
                <th className="py-3.5 px-4">Volume</th>
                <th className="py-3.5 px-4">PO Total (AUD)</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Custom Artwork</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredOrders.map((order) => {
                const item = order.order_items?.[0];
                return (
                  <tr
                    key={order.id}
                    className="hover:bg-emerald-50/30 transition cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <td className="py-3.5 px-4">
                      <strong className="block font-bold text-stone-900">{order.id}</strong>
                      <span className="text-[10px] text-stone-400">
                        {new Date(order.created_at).toLocaleDateString("en-AU")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <strong className="block text-stone-900">
                        {order.shipping_address.company_name}
                      </strong>
                      <span className="text-[10px] text-stone-500 font-mono">
                        ABN: {order.shipping_address.abn || "Verified"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="line-clamp-1 font-medium text-stone-800">
                        {item?.products?.name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-stone-900">
                      {item?.quantity.toLocaleString()} units
                    </td>
                    <td className="py-3.5 px-4 font-display font-bold text-[#114C4A]">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      {item?.custom_design_path ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <Sparkles className="w-3 h-3" />
                          <span>Custom Print</span>
                        </span>
                      ) : (
                        <span className="text-stone-400 text-[11px]">Unbranded</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Order Detailed Modal / Inspection Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel bg-white/95 rounded-3xl border border-stone-200 max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-stone-400">Order Inspection Hub</span>
                <h3 className="font-display text-2xl font-bold text-stone-900 mt-0.5">
                  Order {selectedOrder.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold p-1"
              >
                ✕ Close
              </button>
            </div>

            {/* Status Controls */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <span className="text-xs font-bold uppercase text-stone-500 block">
                Update Production & Logistics Status
              </span>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={selectedOrder.status === "pending" ? "primary" : "outline"}
                  onClick={() => handleUpdateStatus(selectedOrder.id, "pending")}
                  className="text-xs"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending</span>
                </Button>

                <Button
                  size="sm"
                  variant={selectedOrder.status === "manufacturing" ? "primary" : "outline"}
                  onClick={() => handleUpdateStatus(selectedOrder.id, "manufacturing")}
                  className="text-xs"
                >
                  <Factory className="w-3.5 h-3.5" />
                  <span>Start Manufacturing</span>
                </Button>

                <Button
                  size="sm"
                  variant={selectedOrder.status === "shipped" ? "primary" : "outline"}
                  onClick={() => handleUpdateStatus(selectedOrder.id, "shipped")}
                  className="text-xs"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Mark Dispatched (In Transit)</span>
                </Button>

                <Button
                  size="sm"
                  variant={selectedOrder.status === "delivered" ? "primary" : "outline"}
                  onClick={() => handleUpdateStatus(selectedOrder.id, "delivered")}
                  className="text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Delivered</span>
                </Button>
              </div>
            </div>

            {/* Buyer Uploaded Print Asset Review */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#114C4A]" />
                  <span>Buyer-Uploaded Brand Design File</span>
                </span>
                <span className="text-[10px] bg-[#114C4A] text-white px-2 py-0.5 rounded-full font-bold">
                  Supabase Private Storage
                </span>
              </div>

              {selectedOrder.order_items?.[0]?.custom_design_path ? (
                <div className="space-y-2 text-xs">
                  <p className="font-mono text-stone-700 bg-white p-2 rounded-lg border border-emerald-200">
                    {selectedOrder.order_items[0].custom_design_path}
                  </p>
                  {selectedOrder.order_items[0].custom_instructions && (
                    <p className="text-stone-600 italic">
                      <strong>Client Notes:</strong> &ldquo;
                      {selectedOrder.order_items[0].custom_instructions}&rdquo;
                    </p>
                  )}
                  <div className="pt-2">
                    <button
                      onClick={() => alert("Simulating secure download of buyer design asset vector.")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#114C4A] text-white font-medium text-xs shadow-sm hover:bg-[#0C3E3B]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Production Vector Proof</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-stone-500">No custom print file uploaded. Standard unbranded packaging.</p>
              )}
            </div>

            {/* Destination & Logistics */}
            <div className="grid grid-cols-2 gap-4 text-xs text-stone-600">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <strong className="block text-stone-900 mb-1">Australian Delivery Destination:</strong>
                <p>{selectedOrder.shipping_address.company_name}</p>
                <p>{selectedOrder.shipping_address.street_address}</p>
                <p>{selectedOrder.shipping_address.suburb_city}, {selectedOrder.shipping_address.state}</p>
                <p>Phone: {selectedOrder.shipping_address.phone}</p>
              </div>

              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <strong className="block text-stone-900 mb-1">Australian Freight ID:</strong>
                <p className="font-mono font-bold text-[#114C4A]">
                  {selectedOrder.tracking_number || "Awaiting assignment"}
                </p>
                <Link
                  href="/admin/logistics"
                  className="text-xs text-[#114C4A] underline mt-2 block font-semibold"
                >
                  Manage in Freight Dispatcher →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
