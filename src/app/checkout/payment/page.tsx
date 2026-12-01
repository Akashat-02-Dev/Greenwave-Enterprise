"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuote } from "@/lib/store/QuoteContext";
import { useAuth } from "@/lib/auth/AuthContext";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { Order, ShippingAddress } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatCurrency, getTierForQuantity } from "@/lib/utils";
import { 
  Building2, 
  MapPin, 
  CreditCard, 
  CheckCircle2, 
  ShieldCheck, 
  Truck, 
  ArrowRight, 
  ArrowLeft 
} from "lucide-react";

export default function CheckoutPaymentPage() {
  const router = useRouter();
  const { profile, isAuthenticated, isInitialized } = useAuth();
  const { activeItem, shippingAddress, setShippingAddress, clearQuote } = useQuote();

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated]);

  const product = activeItem?.product || INITIAL_PRODUCTS[0];
  const quantity = activeItem?.quantity || product.moq;

  const { tierPrice } = getTierForQuantity(
    product.bulk_pricing_tiers || [],
    quantity,
    product.base_price
  );

  const totalAmount = Number((tierPrice * quantity).toFixed(2));

  const [paymentTerms, setPaymentTerms] = useState<"invoice30" | "eft" | "card">("invoice30");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ShippingAddress>(shippingAddress);

  const handleInputChange = (field: keyof ShippingAddress, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFinalizeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setIsSubmitting(true);

    // Save updated address
    setShippingAddress(formData);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          shippingAddress: formData,
          paymentTerms,
          artworkFileName: activeItem?.artwork?.fileName || null,
          customInstructions: activeItem?.artwork?.instructions || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.order) {
        setOrderError(data.error || "Unable to verify and place order.");
        setIsSubmitting(false);
        return;
      }

      const newOrder = data.order as Order;
      const existingOrders = JSON.parse(sessionStorage.getItem("greenwave_orders") || "[]");
      sessionStorage.setItem("greenwave_orders", JSON.stringify([newOrder, ...existingOrders]));

      clearQuote();
      setIsSubmitting(false);
      router.push(`/dashboard/orders/${newOrder.id}`);
    } catch {
      setOrderError("Network error submitting order. Please retry.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <button
          onClick={() => router.push("/checkout/configure")}
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#114C4A] transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Quote Configuration</span>
        </button>
        <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A] block">
          Final Verification
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
          Order Confirmation & Delivery Dispatch
        </h1>
      </div>

      <form onSubmit={handleFinalizeOrder} className="space-y-8">
        {orderError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs">
            <strong>Order Verification Failed:</strong> {orderError}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Column: Enterprise Billing & Australian Freight Delivery Address */}
          <div className="md:col-span-7 space-y-6">
            {/* Enterprise Verification */}
            <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                <Building2 className="w-5 h-5 text-[#114C4A]" />
                <h3 className="font-display text-base font-bold text-stone-900">
                  Australian Enterprise Client
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Company Legal Entity</label>
                  <input
                    type="text"
                    required
                    value={formData.company_name}
                    onChange={(e) => handleInputChange("company_name", e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Australian Business Number (ABN)</label>
                  <input
                    type="text"
                    required
                    value={formData.abn || ""}
                    onChange={(e) => handleInputChange("abn", e.target.value)}
                    placeholder="e.g. 51 824 753 556"
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-stone-600 font-semibold mb-1">Primary Procurement Contact</label>
                  <input
                    type="text"
                    required
                    value={formData.recipient_name}
                    onChange={(e) => handleInputChange("recipient_name", e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>
              </div>
            </Card>

            {/* Delivery Destination */}
            <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                <MapPin className="w-5 h-5 text-[#114C4A]" />
                <h3 className="font-display text-base font-bold text-stone-900">
                  Australian Delivery & Warehouse Address
                </h3>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-stone-600 font-semibold mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={formData.street_address}
                    onChange={(e) => handleInputChange("street_address", e.target.value)}
                    placeholder="e.g. 180 George Street"
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-stone-600 font-semibold mb-1">Suburb / City</label>
                    <input
                      type="text"
                      required
                      value={formData.suburb_city}
                      onChange={(e) => handleInputChange("suburb_city", e.target.value)}
                      placeholder="Sydney"
                      className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-600 font-semibold mb-1">State</label>
                    <select
                      value={formData.state}
                      onChange={(e) =>
                        handleInputChange("state", e.target.value as ShippingAddress["state"])
                      }
                      className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] bg-white"
                    >
                      <option value="NSW">NSW</option>
                      <option value="VIC">VIC</option>
                      <option value="QLD">QLD</option>
                      <option value="WA">WA</option>
                      <option value="SA">SA</option>
                      <option value="TAS">TAS</option>
                      <option value="ACT">ACT</option>
                      <option value="NT">NT</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-600 font-semibold mb-1">Postcode</label>
                    <input
                      type="text"
                      required
                      value={formData.postcode}
                      onChange={(e) => handleInputChange("postcode", e.target.value)}
                      placeholder="2000"
                      className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-600 font-semibold mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="+61 2 9234 5678"
                      className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-600 font-semibold mb-1">Suite / Unit / Dock</label>
                    <input
                      type="text"
                      value={formData.unit_suite || ""}
                      onChange={(e) => handleInputChange("unit_suite", e.target.value)}
                      placeholder="Suite 402, Dock A"
                      className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-stone-600 font-semibold mb-1">
                    Loading Dock / Freight Delivery Notes
                  </label>
                  <textarea
                    rows={2}
                    value={formData.delivery_notes || ""}
                    onChange={(e) => handleInputChange("delivery_notes", e.target.value)}
                    placeholder="Pallet delivery instructions, forklift requirements, etc."
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                </div>
              </div>
            </Card>

            {/* B2B Commercial Payment Terms */}
            <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
                <CreditCard className="w-5 h-5 text-[#114C4A]" />
                <h3 className="font-display text-base font-bold text-stone-900">
                  Payment Terms
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <label
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                    paymentTerms === "invoice30"
                      ? "border-[#114C4A] bg-emerald-50/60 font-semibold text-emerald-950"
                      : "border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="paymentTerms"
                      checked={paymentTerms === "invoice30"}
                      onChange={() => setPaymentTerms("invoice30")}
                      className="text-[#114C4A] focus:ring-[#114C4A]"
                    />
                    <div>
                      <strong>B2B Enterprise Net-30 Invoicing</strong>
                      <span className="block text-stone-500 font-normal">
                        Invoice dispatched upon bill of lading. ABN verified.
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] bg-[#114C4A] text-white px-2 py-0.5 rounded-full font-bold">
                    Standard B2B
                  </span>
                </label>

                <label
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                    paymentTerms === "eft"
                      ? "border-[#114C4A] bg-emerald-50/60 font-semibold text-emerald-950"
                      : "border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="paymentTerms"
                      checked={paymentTerms === "eft"}
                      onChange={() => setPaymentTerms("eft")}
                      className="text-[#114C4A] focus:ring-[#114C4A]"
                    />
                    <div>
                      <strong>Direct Corporate Electronic Funds Transfer (EFT)</strong>
                      <span className="block text-stone-500 font-normal">
                        BSB / Account numbers provided on official PO invoice.
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </Card>
          </div>

          {/* Right Column: Order Summary & Place Order Button */}
          <div className="md:col-span-5 space-y-6">
            <Card className="p-6 rounded-2xl border-2 border-emerald-900/15 bg-white/95 space-y-4">
              <h3 className="font-display text-base font-bold text-stone-900 border-b border-stone-100 pb-3">
                Order Review
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <strong className="block text-stone-900">{product.name}</strong>
                  <span className="text-stone-500">
                    {quantity.toLocaleString()} units @ {formatCurrency(tierPrice)} / unit
                  </span>
                </div>

                {activeItem?.artwork && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px]">
                    <span className="font-bold">Custom Print File:</span> {activeItem.artwork.fileName}
                  </div>
                )}

                <div className="pt-3 border-t border-stone-200 space-y-1.5 text-stone-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <strong className="text-stone-900">{formatCurrency(totalAmount)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Port Freight & Dispatch:</span>
                    <span className="text-emerald-700 font-semibold">Included</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Composting & Quality Audit:</span>
                    <span className="text-emerald-700 font-semibold">Verified</span>
                  </div>
                  <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                    <span className="text-base font-bold text-stone-900">Total Purchase Order:</span>
                    <strong className="font-display text-2xl font-black text-[#114C4A]">
                      {formatCurrency(totalAmount)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Approval Status Notice */}
              {profile?.approval_status === "pending" && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-1.5">
                  <strong className="block font-bold flex items-center gap-1.5 text-amber-950">
                    <span>⏳ ABN Verification in Progress</span>
                  </strong>
                  <p className="text-[11px] leading-relaxed">
                    Your wholesale account is currently awaiting Greenwave Operations review. You will be able to confirm and place orders immediately once approved by an administrator.
                  </p>
                  <Link
                    href="/dashboard"
                    className="inline-block text-[11px] font-bold text-[#114C4A] underline pt-0.5"
                  >
                    View Account Status in Buyer Hub →
                  </Link>
                </div>
              )}

              {profile?.approval_status === "suspended" && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1">
                  <strong className="block font-bold">⛔ Account Suspended</strong>
                  <p className="text-[11px]">Wholesale purchasing has been temporarily restricted for this account.</p>
                </div>
              )}

              <Button
                type="submit"
                disabled={profile?.approval_status === "pending" || profile?.approval_status === "suspended"}
                isLoading={isSubmitting}
                size="lg"
                className="w-full text-sm shadow-xl disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed"
              >
                {profile?.approval_status === "pending" ? (
                  <span>⏳ Awaiting Admin Approval to Submit PO</span>
                ) : profile?.approval_status === "suspended" ? (
                  <span>Account Suspended</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" />
                    <span>Confirm & Submit Bulk Order</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>

              <div className="text-[11px] text-stone-500 space-y-1 pt-2">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#114C4A]" />
                  <span>Row-Level Security guaranteed in PostgreSQL</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#114C4A]" />
                  <span>Direct freight tracking assigned upon submission</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
