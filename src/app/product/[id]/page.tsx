"use client";

import React, { useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { INITIAL_PRODUCTS, getPlatformProducts } from "@/lib/mockData";
import { MaterialBadge, StockBadge, CategoryBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatCurrency, getTierForQuantity } from "@/lib/utils";
import { useQuote } from "@/lib/store/QuoteContext";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  Calculator, 
  Layers,
  FileCheck,
  Clock,
  Award
} from "lucide-react";

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { startQuote } = useQuote();

  const productId = params?.id as string;
  const [product, setProduct] = useState(() => {
    const list = getPlatformProducts();
    return list.find((p) => p.id === productId) || INITIAL_PRODUCTS[0];
  });

  const [quantity, setQuantity] = useState<number>(product.moq);

  const { tierPrice, savingsPercent } = getTierForQuantity(
    product.bulk_pricing_tiers || [],
    quantity,
    product.base_price
  );

  const totalCalculated = Number((tierPrice * quantity).toFixed(2));
  const isBelowMOQ = quantity < product.moq;

  const handleLaunchQuote = () => {
    startQuote(product, quantity);
    router.push("/checkout/configure");
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back to Catalog Link */}
      <Link
        href="/catalog"
        className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 hover:text-[#114C4A] transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Product Catalog</span>
      </Link>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Image Gallery & Certifications */}
        <div className="lg:col-span-6 space-y-6">
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden glass-card border border-stone-200 shadow-lg">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-stone-400">
                <Layers className="w-16 h-16" />
              </div>
            )}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
              <CategoryBadge category={product.category} />
              <MaterialBadge material={product.material} />
            </div>
            <div className="absolute top-4 right-4">
              <StockBadge status={product.stock_status} />
            </div>
          </div>

          {/* Compliance & Export Verification Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card p-4 rounded-2xl border border-stone-200 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#114C4A] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-xs font-bold text-stone-900">Australian AS Standards</strong>
                <span className="text-[11px] text-stone-500">AS 5810 / AS 4736 Certified Safe</span>
              </div>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-stone-200 flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#114C4A] shrink-0 mt-0.5" />
              <div>
                <strong className="block text-xs font-bold text-stone-900">Direct Port Freight</strong>
                <span className="text-[11px] text-stone-500">Sydney, Melbourne & Brisbane Hubs</span>
              </div>
            </div>
          </div>

          {/* Certifications and Lead Time Badges */}
          <div className="glass-card p-5 rounded-2xl border border-stone-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
              <Award className="w-4 h-4 text-[#114C4A]" />
              <span>Independent Industry Certifications</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(product.certifications && product.certifications.length > 0
                ? product.certifications
                : ["AS 5810 Australian Home Compost", "Sedex SMETA Audited", "Non-Toxic Plant Dyes"]
              ).map((cert, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{cert}</span>
                </span>
              ))}
            </div>

            {product.lead_time && (
              <div className="pt-2 border-t border-stone-100 flex items-center gap-2 text-xs text-stone-600">
                <Clock className="w-3.5 h-3.5 text-[#114C4A]" />
                <span>Production & Fulfillment: <strong>{product.lead_time}</strong></span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Specifications & Dynamic Tier Pricing Matrix */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A]">
                Direct Factory Wholesale
              </span>
              <span className="text-stone-300">•</span>
              <CategoryBadge category={product.category} />
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937] tracking-tight">
              {product.name}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed mt-3">
              {product.description}
            </p>

            {/* Available Materials Spec Matrix */}
            {product.available_materials && product.available_materials.length > 0 && (
              <div className="mt-4 p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
                <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#114C4A]" />
                  <span>Available Material Compositions:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {product.available_materials.map((mat, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-800 text-xs font-medium shadow-xs"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Tier Pricing Table */}
          <Card className="p-6 rounded-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#114C4A]" />
                <h3 className="font-display text-sm font-bold text-stone-900">
                  Bulk Tier Volume Matrix
                </h3>
              </div>
              <span className="text-xs text-stone-400">AUD / Unit (Ex. GST)</span>
            </div>

            <div className="divide-y divide-stone-100">
              {product.bulk_pricing_tiers?.map((tier) => {
                const isSelected =
                  quantity >= tier.min_qty && (tier.max_qty === null || quantity <= tier.max_qty);

                return (
                  <div
                    key={tier.id}
                    className={`py-2.5 px-3 rounded-xl flex items-center justify-between transition text-xs ${
                      isSelected
                        ? "bg-emerald-50 border border-emerald-200 font-semibold text-emerald-950"
                        : "text-stone-700"
                    }`}
                  >
                    <div>
                      <span>
                        {tier.min_qty.toLocaleString()}
                        {tier.max_qty ? ` – ${tier.max_qty.toLocaleString()}` : "+"} units
                      </span>
                      {isSelected && (
                        <span className="ml-2 bg-[#114C4A] text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                          Active Tier
                        </span>
                      )}
                    </div>
                    <span className="font-display text-sm font-bold text-[#114C4A]">
                      {formatCurrency(tier.price_per_unit)} / unit
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Dynamic Bulk Calculator Widget */}
          <Card className="p-6 rounded-2xl border-2 border-emerald-900/15 bg-white/95 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <strong className="block text-sm font-display font-bold text-stone-900">
                  Configure Order Quantity
                </strong>
                <span className="text-xs text-stone-500">
                  Minimum Order Quantity (MOQ): <strong>{product.moq.toLocaleString()} units</strong>
                </span>
              </div>
              {savingsPercent > 0 && (
                <span className="bg-[#86EFAC] text-[#0C3E3B] text-xs font-bold px-2.5 py-1 rounded-full">
                  Save {savingsPercent}% at volume
                </span>
              )}
            </div>

            {/* Quantity Slider and Input */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  step={250}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full text-lg font-bold text-stone-900 px-4 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
                <span className="text-xs text-stone-500 font-medium shrink-0">Units</span>
              </div>

              {/* Quick Select Preset Buttons */}
              <div className="flex flex-wrap gap-2">
                {[product.moq, product.moq * 2, product.moq * 5, product.moq * 10].map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setQuantity(preset)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      quantity === preset
                        ? "bg-[#114C4A] text-white"
                        : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    {preset.toLocaleString()} units
                  </button>
                ))}
              </div>

              {isBelowMOQ && (
                <p className="text-xs text-rose-600 font-medium">
                  ⚠️ Quantity is below minimum order requirement ({product.moq.toLocaleString()} units).
                </p>
              )}
            </div>

            {/* Calculated Order Summary Box */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs text-stone-600">
                <span>Unit Price (Tier Adjusted):</span>
                <strong className="text-stone-900">{formatCurrency(tierPrice)}</strong>
              </div>
              <div className="flex justify-between text-xs text-stone-600">
                <span>Volume Units:</span>
                <strong>{quantity.toLocaleString()}</strong>
              </div>
              <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-stone-900">Estimated Total (AUD):</span>
                <strong className="font-display text-2xl font-black text-[#114C4A]">
                  {formatCurrency(totalCalculated)}
                </strong>
              </div>
              <span className="text-[10px] text-stone-400 block text-right">
                Includes manufacturing & export quality inspection. Freight calculated at checkout.
              </span>
            </div>

            {/* CTA Button */}
            <Button
              onClick={handleLaunchQuote}
              size="lg"
              disabled={isBelowMOQ}
              className="w-full shadow-lg text-sm"
            >
              <Sparkles className="w-4 h-4 text-[#86EFAC]" />
              <span>Proceed to Custom Branding & Checkout</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Card>

          {/* Bespoke Branding Assurance */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-3">
            <FileCheck className="w-5 h-5 text-[#114C4A] shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950">
              <strong>Need Custom Logo Printing?</strong>
              <p className="text-emerald-800 mt-0.5">
                On the next step, upload your brand vector file (.SVG, .AI, .PDF) to preview silkscreening or laser engraving proofs directly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1600px] mx-auto px-4 py-20 text-center text-xs text-stone-500">
          Loading sustainable wholesale specifications...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
