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
  Truck, 
  CheckCircle2, 
  Search, 
  MapPin, 
  Save, 
  ExternalLink,
  ShieldCheck,
  Building2
} from "lucide-react";

export default function AdminLogisticsPage() {
  const { profile, isAuthenticated, isInitialized } = useAuth();

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "admin")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [editingTrackingId, setEditingTrackingId] = useState<string | null>(null);
  const [trackingInput, setTrackingInput] = useState<string>("");
  const [carrierInput, setCarrierInput] = useState<string>("StarTrack Express");
  const [savedSuccessId, setSavedSuccessId] = useState<string | null>(null);

  const handleStartEditTracking = (order: Order) => {
    setEditingTrackingId(order.id);
    setTrackingInput(order.tracking_number || "");
  };

  const handleSaveTracking = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              tracking_number: trackingInput,
              status: o.status === "pending" || o.status === "manufacturing" ? "shipped" : o.status,
            }
          : o
      )
    );
    setEditingTrackingId(null);
    setSavedSuccessId(orderId);
    setTimeout(() => setSavedSuccessId(null), 3000);
  };

  const handleQuickStatusChange = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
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
            Australian Freight & Dispatch Manager
          </h1>
          <p className="text-xs text-stone-500">
            Assign Australian freight tracking IDs, synchronize carrier manifests (StarTrack, Toll, Australia Post), and trigger automated tracking events.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full text-xs text-emerald-900 font-semibold">
          <Truck className="w-4 h-4 text-[#114C4A]" />
          <span>Active Hub: Port Botany / Sydney Distribution Terminal</span>
        </div>
      </div>

      {/* Orders Dispatch Queue */}
      <div className="space-y-4">
        {orders.map((order) => {
          const item = order.order_items?.[0];
          const isEditing = editingTrackingId === order.id;

          return (
            <Card
              key={order.id}
              className="p-6 rounded-2xl border border-stone-200 bg-white/95 space-y-4 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div className="flex items-center gap-3">
                  <strong className="font-display text-base font-bold text-stone-900">
                    {order.id}
                  </strong>
                  <OrderStatusBadge status={order.status} />
                  {savedSuccessId === order.id && (
                    <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tracking Dispatched!</span>
                    </span>
                  )}
                </div>
                <span className="text-xs text-stone-500 font-mono">
                  {order.shipping_address.company_name} (ABN: {order.shipping_address.abn || "Verified"})
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center text-xs">
                {/* Destination Info */}
                <div className="lg:col-span-4 space-y-1 text-stone-600">
                  <span className="text-stone-400 font-medium block">Destination Warehouse:</span>
                  <strong className="block text-stone-900">
                    {order.shipping_address.street_address}, {order.shipping_address.suburb_city}{" "}
                    {order.shipping_address.state} {order.shipping_address.postcode}
                  </strong>
                  <p className="text-stone-500">Attn: {order.shipping_address.recipient_name} ({order.shipping_address.phone})</p>
                  {order.shipping_address.delivery_notes && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 p-1.5 rounded border border-amber-200 mt-1">
                      Note: {order.shipping_address.delivery_notes}
                    </p>
                  )}
                </div>

                {/* Tracking Assignment & Dispatch Editor */}
                <div className="lg:col-span-5 p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    Australian Freight Consignment Assignment
                  </span>

                  {isEditing ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <select
                          value={carrierInput}
                          onChange={(e) => setCarrierInput(e.target.value)}
                          className="p-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold"
                        >
                          <option value="StarTrack Express">StarTrack Express</option>
                          <option value="Toll Intermodal">Toll Intermodal</option>
                          <option value="Australia Post B2B">Australia Post B2B</option>
                        </select>
                        <input
                          type="text"
                          value={trackingInput}
                          onChange={(e) => setTrackingInput(e.target.value)}
                          placeholder="e.g. STAR-AU-99281746"
                          className="flex-1 p-2 rounded-lg border border-stone-300 font-mono font-bold text-xs focus:outline-none focus:border-[#114C4A]"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingTrackingId(null)}
                          className="px-3 py-1 rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-100"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSaveTracking(order.id)}
                          className="px-3 py-1 rounded-lg bg-[#114C4A] text-white font-semibold hover:bg-[#0C3E3B]"
                        >
                          Sync & Dispatch
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-[#114C4A]" />
                        {order.tracking_number ? (
                          <span className="font-mono font-bold text-[#114C4A] text-sm">
                            {order.tracking_number}
                          </span>
                        ) : (
                          <span className="text-stone-400 italic">No tracking number assigned yet</span>
                        )}
                      </div>
                      <button
                        onClick={() => handleStartEditTracking(order)}
                        className="px-3 py-1 rounded-full bg-white border border-stone-200 text-stone-800 hover:bg-stone-100 font-semibold"
                      >
                        {order.tracking_number ? "Edit Tracking" : "Assign Freight ID"}
                      </button>
                    </div>
                  )}
                </div>

                {/* State Progressions */}
                <div className="lg:col-span-3 space-y-1.5 flex flex-col items-start lg:items-end">
                  <span className="text-stone-400 font-medium">Quick Lifecycle Progression:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {order.status !== "manufacturing" && (
                      <button
                        onClick={() => handleQuickStatusChange(order.id, "manufacturing")}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-semibold"
                      >
                        Factory
                      </button>
                    )}
                    {order.status !== "shipped" && (
                      <button
                        onClick={() => handleQuickStatusChange(order.id, "shipped")}
                        className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-semibold"
                      >
                        Dispatched
                      </button>
                    )}
                    {order.status !== "delivered" && (
                      <button
                        onClick={() => handleQuickStatusChange(order.id, "delivered")}
                        className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-black text-white text-[11px] font-semibold"
                      >
                        Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
