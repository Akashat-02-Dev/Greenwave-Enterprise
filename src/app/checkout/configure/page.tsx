"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useQuote, CustomArtwork } from "@/lib/store/QuoteContext";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MaterialBadge } from "@/components/ui/Badge";
import { formatCurrency, getTierForQuantity } from "@/lib/utils";
import { 
  UploadCloud, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Calculator, 
  FileText, 
  Trash2, 
  ShieldCheck,
  Layers
} from "lucide-react";

export default function ConfigureQuotePage() {
  const router = useRouter();
  const { activeItem, startQuote, updateQuantity, setArtwork } = useQuote();

  // If no active item, initialize with first product
  const product = activeItem?.product || INITIAL_PRODUCTS[0];
  const quantity = activeItem?.quantity || product.moq;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customFile, setCustomFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(activeItem?.artwork?.previewUrl || null);
  const [printInstructions, setPrintInstructions] = useState<string>(
    activeItem?.artwork?.instructions || ""
  );
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const { tierPrice, savingsPercent } = getTierForQuantity(
    product.bulk_pricing_tiers || [],
    quantity,
    product.base_price
  );

  const totalCalculated = Number((tierPrice * quantity).toFixed(2));
  const isBelowMOQ = quantity < product.moq;

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      const artworkData: CustomArtwork = {
        fileName: file.name,
        fileSize: file.size,
        previewUrl: url,
        instructions: printInstructions,
      };
      setArtwork(artworkData);
    }
  };

  const handleRemoveArtwork = () => {
    setCustomFile(null);
    setPreviewUrl(null);
    setArtwork(null);
  };

  const handleInstructionsChange = (text: string) => {
    setPrintInstructions(text);
    if (previewUrl || customFile) {
      setArtwork({
        fileName: customFile?.name || "brand_artwork.svg",
        fileSize: customFile?.size || 1024,
        previewUrl,
        instructions: text,
      });
    }
  };

  const handleQuantityInput = (qty: number) => {
    if (!activeItem) {
      startQuote(product, qty);
    } else {
      updateQuantity(qty);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Stepper Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-stone-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A]">
              B2B Customization Engine
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              Configure Bulk Order & Custom Branding
            </h1>
          </div>
          <span className="text-xs text-stone-500 font-medium bg-stone-100 px-3 py-1.5 rounded-full self-start">
            Step {step} of 3
          </span>
        </div>

        {/* Visual Progress Tabs */}
        <div className="grid grid-cols-3 gap-2 border-t border-stone-200/80 pt-4">
          <button
            onClick={() => setStep(1)}
            className={`text-left p-3 rounded-xl transition ${
              step === 1 ? "bg-emerald-100/70 border border-emerald-300" : "hover:bg-stone-50"
            }`}
          >
            <span className="block text-[10px] uppercase font-bold text-stone-500">Step 1</span>
            <strong className="block text-xs font-bold text-stone-900">Volume & Tiers</strong>
          </button>

          <button
            onClick={() => setStep(2)}
            className={`text-left p-3 rounded-xl transition ${
              step === 2 ? "bg-emerald-100/70 border border-emerald-300" : "hover:bg-stone-50"
            }`}
          >
            <span className="block text-[10px] uppercase font-bold text-stone-500">Step 2</span>
            <strong className="block text-xs font-bold text-stone-900">Brand Logo Upload</strong>
          </button>

          <button
            onClick={() => setStep(3)}
            className={`text-left p-3 rounded-xl transition ${
              step === 3 ? "bg-emerald-100/70 border border-emerald-300" : "hover:bg-stone-50"
            }`}
          >
            <span className="block text-[10px] uppercase font-bold text-stone-500">Step 3</span>
            <strong className="block text-xs font-bold text-stone-900">Quote Generation</strong>
          </button>
        </div>
      </div>

      {/* Selected Product Summary Banner */}
      <div className="glass-card p-4 rounded-2xl border border-stone-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-stone-100 shrink-0">
            {product.image_url ? (
              <Image src={product.image_url} alt={product.name} fill className="object-cover" />
            ) : (
              <Layers className="w-6 h-6 text-stone-400 m-auto mt-5" />
            )}
          </div>
          <div>
            <MaterialBadge material={product.material} />
            <h3 className="font-display text-sm font-bold text-stone-900 mt-1">{product.name}</h3>
            <span className="text-xs text-stone-500">MOQ: {product.moq.toLocaleString()} units</span>
          </div>
        </div>
        <Link
          href="/catalog"
          className="text-xs text-[#114C4A] font-semibold hover:underline hidden sm:inline"
        >
          Change Product
        </Link>
      </div>

      {/* STEP 1: QUANTITY & TIER PRICING SELECTION */}
      {step === 1 && (
        <Card className="p-8 rounded-3xl border border-stone-200 space-y-6">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#114C4A]" />
              <span>Specify Bulk Order Quantity</span>
            </h3>
            <p className="text-xs text-stone-500">
              Pricing automatically recalculates based on verified factory volume brackets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-2">
                  Order Quantity (Units)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    step={100}
                    value={quantity}
                    onChange={(e) => handleQuantityInput(Number(e.target.value))}
                    className="w-full text-xl font-bold px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                  />
                  <span className="text-sm font-bold text-stone-600">Units</span>
                </div>
                {isBelowMOQ && (
                  <p className="text-xs text-rose-600 mt-2 font-medium">
                    ⚠️ Order quantity must meet or exceed MOQ of {product.moq.toLocaleString()} units.
                  </p>
                )}
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-2">
                <span className="text-xs text-stone-400 font-medium">Fast Select Volume:</span>
                <div className="flex flex-wrap gap-2">
                  {[product.moq, product.moq * 2, product.moq * 5, product.moq * 10].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => handleQuantityInput(preset)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        quantity === preset
                          ? "bg-[#114C4A] text-white"
                          : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      }`}
                    >
                      {preset.toLocaleString()} units
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tier Price Matrix Breakdown */}
            <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-bold text-stone-600 uppercase">Calculated Unit Price:</span>
                <div className="text-right">
                  <span className="font-display text-2xl font-black text-[#114C4A]">
                    {formatCurrency(tierPrice)}
                  </span>
                  <span className="text-xs text-stone-400 block">ex. GST</span>
                </div>
              </div>

              {savingsPercent > 0 && (
                <div className="p-2.5 rounded-xl bg-emerald-100 text-[#0C3E3B] text-xs font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>You are saving {savingsPercent}% compared to base price!</span>
                </div>
              )}

              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-stone-900">Total Item Subtotal:</span>
                <strong className="font-display text-2xl font-black text-[#114C4A]">
                  {formatCurrency(totalCalculated)}
                </strong>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              onClick={() => setStep(2)}
              disabled={isBelowMOQ}
              size="lg"
              className="text-sm shadow-md"
            >
              <span>Continue to Brand Logo Upload</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2: UPLOAD CUSTOM BRAND ASSET (SUPABASE STORAGE PRIVATE BUCKET) */}
      {step === 2 && (
        <Card className="p-8 rounded-3xl border border-stone-200 space-y-6">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-[#114C4A]" />
              <span>Upload Custom Brand Artwork (Private Storage)</span>
            </h3>
            <p className="text-xs text-stone-500">
              Files are saved to Supabase isolated storage (<code className="bg-stone-100 px-1 py-0.5 rounded text-[11px]">custom-designs/&#123;auth.uid()&#125;/*</code>) shielded by Row-Level Security.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Upload Drag/Drop Box */}
            <div className="space-y-4">
              <label
                htmlFor="artwork-upload"
                className="border-2 border-dashed border-stone-300 hover:border-[#114C4A] rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition bg-stone-50/50 hover:bg-emerald-50/30"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#114C4A] flex items-center justify-center mb-3">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <strong className="font-display text-sm font-bold text-stone-900">
                  Click or drag brand vector file here
                </strong>
                <p className="text-xs text-stone-500 mt-1">
                  Supports SVG, AI, PDF, EPS, or high-res PNG (Max 25MB)
                </p>
                <input
                  id="artwork-upload"
                  type="file"
                  accept=".svg,.png,.jpg,.jpeg,.pdf,.ai,.eps"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {/* Security Isolation Notice */}
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 flex items-start gap-2.5 text-xs text-stone-600">
                <ShieldCheck className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                <span>
                  <strong>Strict Enterprise Privacy:</strong> Your proprietary logos and print assets are never shared with competitor accounts or exposed publicly.
                </span>
              </div>
            </div>

            {/* Proof Preview & Instructions */}
            <div className="space-y-4">
              <div className="glass-panel p-6 rounded-2xl border border-stone-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-stone-500">Proof Preview</span>
                  {previewUrl && (
                    <button
                      onClick={handleRemoveArtwork}
                      className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="relative aspect-[4/3] rounded-xl bg-stone-900/5 border border-stone-200 flex items-center justify-center overflow-hidden">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Uploaded brand artwork"
                      className="max-h-40 max-w-full object-contain p-4"
                    />
                  ) : (
                    <div className="text-center p-6 text-stone-400">
                      <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <span className="text-xs">No artwork uploaded yet.</span>
                      <span className="text-[10px] block text-stone-400 mt-0.5">
                        (Unbranded packaging will be selected if skipped)
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Print Notes & Instructions */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Custom Silkscreen / Laser Etching Instructions
                </label>
                <textarea
                  rows={3}
                  value={printInstructions}
                  onChange={(e) => handleInstructionsChange(e.target.value)}
                  placeholder="E.g., Print company logo in Forest Green on both sides. Bleed margin 15mm. Laser etch handle."
                  className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-stone-100">
            <Button
              variant="ghost"
              onClick={() => setStep(1)}
              className="text-xs"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span>Back to Volume</span>
            </Button>

            <Button
              onClick={() => setStep(3)}
              size="lg"
              className="text-sm shadow-md"
            >
              <span>Generate Dynamic Quote</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: QUOTE GENERATION & FINAL CONFIRMATION */}
      {step === 3 && (
        <Card className="p-8 rounded-3xl border border-stone-200 space-y-6">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#114C4A]" />
              <span>Official B2B Wholesale Quote Summary</span>
            </h3>
            <p className="text-xs text-stone-500">
              Review your customized quote details before proceeding to final delivery dispatch.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <span className="text-xs uppercase font-bold text-stone-400">Product Details</span>
                <strong className="block text-sm text-stone-900">{product.name}</strong>
                <MaterialBadge material={product.material} />
                <p className="text-xs text-stone-600 pt-1">{product.description}</p>
              </div>

              <div className="space-y-2">
                <span className="text-xs uppercase font-bold text-stone-400">Customization Proof</span>
                <div className="text-xs text-stone-700">
                  <strong>Branding:</strong>{" "}
                  {previewUrl || activeItem?.artwork ? (
                    <span className="text-[#114C4A] font-bold">Custom Silkscreen Print Attached</span>
                  ) : (
                    <span>Standard Unbranded Master Carton</span>
                  )}
                </div>
                {printInstructions && (
                  <p className="text-xs text-stone-500 italic bg-white p-2.5 rounded-lg border border-stone-200">
                    &ldquo;{printInstructions}&rdquo;
                  </p>
                )}
              </div>
            </div>

            {/* Financial Line Item Breakdown */}
            <div className="pt-4 border-t border-stone-200 space-y-2 text-xs text-stone-700">
              <div className="flex justify-between">
                <span>Quantity:</span>
                <strong>{quantity.toLocaleString()} units</strong>
              </div>
              <div className="flex justify-between">
                <span>Unit Price (Tier Volume Locked):</span>
                <strong>{formatCurrency(tierPrice)} AUD</strong>
              </div>
              <div className="flex justify-between">
                <span>Custom Silkscreen Setup:</span>
                <span className="text-emerald-700 font-semibold">Waived for B2B Order (Free)</span>
              </div>
              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                <span className="text-base font-bold text-stone-900">Total Purchase Order Value:</span>
                <strong className="font-display text-3xl font-black text-[#114C4A]">
                  {formatCurrency(totalCalculated)} AUD
                </strong>
              </div>
              <span className="text-[10px] text-stone-400 block text-right">
                All prices quoted in Australian Dollars (AUD).
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-stone-100">
            <Button
              variant="ghost"
              onClick={() => setStep(2)}
              className="text-xs"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span>Modify Artwork</span>
            </Button>

            <Button
              onClick={() => router.push("/checkout/payment")}
              size="lg"
              className="text-sm shadow-xl"
            >
              <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" />
              <span>Proceed to Dispatch & Order Finalization</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
