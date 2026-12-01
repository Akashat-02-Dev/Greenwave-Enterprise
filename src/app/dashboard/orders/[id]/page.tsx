"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { INITIAL_ORDERS } from "@/lib/mockData";
import { Order } from "@/types/database";
import { StatusStepper } from "@/components/ui/StatusStepper";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MaterialBadge, OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { 
  ArrowLeft, 
  Truck, 
  MapPin, 
  FileText, 
  Download, 
  Printer, 
  Sparkles, 
  ShieldCheck, 
  Layers,
  CheckCircle2
} from "lucide-react";

function OrderTrackingDetailContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    // Check session orders first (for newly placed orders)
    const sessionOrders = sessionStorage.getItem("greenwave_orders");
    let found: Order | undefined;
    if (sessionOrders) {
      try {
        const parsed: Order[] = JSON.parse(sessionOrders);
        found = parsed.find((o) => o.id === orderId);
      } catch (e) {
        console.error("Error reading session orders", e);
      }
    }

    if (!found) {
      found = INITIAL_ORDERS.find((o) => o.id === orderId) || INITIAL_ORDERS[0];
    }

    setOrder(found);
  }, [orderId]);

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-stone-500">Loading order dispatch records...</p>
      </div>
    );
  }

  const item = order.order_items?.[0];
  const product = item?.products;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back to Dashboard Link */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-[#114C4A] transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Buyer Dashboard</span>
      </Link>

      {/* Header Info Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-stone-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
                Order {order.id}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-xs text-stone-500">
              Submitted on {new Date(order.created_at).toLocaleDateString("en-AU", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })} • Direct Australian Logistics Route
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-300 text-stone-700 bg-white/80 hover:bg-stone-50 text-xs font-semibold transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PO Invoice</span>
            </button>
          </div>
        </div>

        {/* Status Stepper Progression Widget */}
        <div className="pt-6 border-t border-stone-200/80">
          <StatusStepper currentStatus={order.status} trackingNumber={order.tracking_number} />
        </div>
      </div>

      {/* Australian Freight Carrier Card */}
      {order.tracking_number && (
        <Card className="p-6 rounded-2xl border-2 border-emerald-900/10 bg-white/95 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#114C4A] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Australian Freight Carrier Assigned
              </span>
              <strong className="block font-mono text-base font-bold text-[#114C4A]">
                {order.tracking_number}
              </strong>
              <span className="text-xs text-stone-500">
                Direct Port Dispatch • Sydney / Melbourne Rail Freight Connection
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active Freight Ping</span>
          </span>
        </Card>
      )}

      {/* Grid: Order Items & Custom Artwork vs Shipping & Financials */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Product & Custom Silkscreen Specimen */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
            <h3 className="font-display text-base font-bold text-stone-900 border-b border-stone-100 pb-3">
              Manufactured Line Items
            </h3>

            <div className="flex items-start gap-4">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                {product?.image_url ? (
                  <Image src={product.image_url} alt={product.name} fill className="object-cover" />
                ) : (
                  <Layers className="w-8 h-8 text-stone-400 m-auto mt-6" />
                )}
              </div>
              <div className="space-y-1 text-xs flex-1">
                {product && <MaterialBadge material={product.material} />}
                <strong className="block font-display text-sm font-bold text-stone-900 mt-1">
                  {product?.name}
                </strong>
                <p className="text-stone-500 line-clamp-2">{product?.description}</p>
                <div className="pt-2 flex justify-between items-center text-stone-700">
                  <span>
                    Volume: <strong>{item?.quantity.toLocaleString()} units</strong>
                  </span>
                  <span>
                    Unit Price: <strong>{formatCurrency(item?.unit_price || 0)} AUD</strong>
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Uploaded Design Asset Preview Card */}
          <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#114C4A]" />
                <h3 className="font-display text-base font-bold text-stone-900">
                  Custom Branding Asset Proof
                </h3>
              </div>
              <span className="text-[10px] bg-emerald-100 text-[#0C3E3B] px-2 py-0.5 rounded-full font-bold">
                Private Supabase Bucket
              </span>
            </div>

            {item?.custom_design_path ? (
              <div className="space-y-3">
                <div className="aspect-[3/1] rounded-xl bg-stone-900/5 border border-stone-200 flex items-center justify-center p-4">
                  <div className="text-center">
                    <FileText className="w-8 h-8 text-[#114C4A] mx-auto mb-1" />
                    <strong className="block text-xs font-mono font-bold text-stone-800">
                      {item.custom_design_path.split("/").pop()}
                    </strong>
                    <span className="text-[10px] text-stone-400">
                      Isolated path: {item.custom_design_path}
                    </span>
                  </div>
                </div>

                {item.custom_instructions && (
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700">
                    <strong className="block text-stone-900 mb-0.5">Factory Print Instructions:</strong>
                    <p className="italic">{item.custom_instructions}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-stone-50 text-center text-xs text-stone-500">
                <span>Standard unbranded batch. Master carton labelling applied.</span>
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Australian Delivery Destination & Financials */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 rounded-2xl border border-stone-200 space-y-3">
            <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
              <MapPin className="w-4 h-4 text-[#114C4A]" />
              <h3 className="font-display text-base font-bold text-stone-900">
                Delivery Destination
              </h3>
            </div>

            <div className="text-xs space-y-1.5 text-stone-600">
              <strong className="block text-stone-900 font-bold">
                {order.shipping_address.company_name}
              </strong>
              <p>Attn: {order.shipping_address.recipient_name}</p>
              {order.shipping_address.abn && <p>ABN: {order.shipping_address.abn}</p>}
              <p>{order.shipping_address.street_address}</p>
              {order.shipping_address.unit_suite && <p>{order.shipping_address.unit_suite}</p>}
              <p>
                {order.shipping_address.suburb_city}, {order.shipping_address.state} {order.shipping_address.postcode}
              </p>
              <p>Phone: {order.shipping_address.phone}</p>
              {order.shipping_address.delivery_notes && (
                <div className="pt-2 text-[11px] text-stone-500 border-t border-stone-100">
                  <strong>Loading Notes:</strong> {order.shipping_address.delivery_notes}
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 rounded-2xl border border-stone-200 space-y-3">
            <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
              <FileText className="w-4 h-4 text-[#114C4A]" />
              <h3 className="font-display text-base font-bold text-stone-900">
                Tax Invoice Summary
              </h3>
            </div>

            <div className="text-xs space-y-2 text-stone-600">
              <div className="flex justify-between">
                <span>Payment Terms:</span>
                <strong className="text-stone-900">Net-30 Enterprise Credit</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Amount:</span>
                <strong className="font-display text-xl font-bold text-[#114C4A]">
                  {formatCurrency(order.total_amount)} AUD
                </strong>
              </div>
              <div className="flex justify-between text-[11px] text-stone-400">
                <span>Tax Invoice Status:</span>
                <span className="text-emerald-700 font-semibold">Authorized & Dispatched</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function OrderTrackingDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-20 text-center text-xs text-stone-500">
          Loading order dispatch records...
        </div>
      }
    >
      <OrderTrackingDetailContent />
    </Suspense>
  );
}
