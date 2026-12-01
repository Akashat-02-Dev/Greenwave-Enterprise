"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MaterialBadge, StockBadge, CategoryBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { useQuote } from "@/lib/store/QuoteContext";
import { useRouter } from "next/navigation";
import { ArrowRight, Layers, Sparkles, CheckCircle2 } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { startQuote } = useQuote();

  const lowestTierPrice = product.bulk_pricing_tiers?.length
    ? Math.min(...product.bulk_pricing_tiers.map((t) => t.price_per_unit))
    : product.base_price;

  const handleStartQuote = (e: React.MouseEvent) => {
    e.preventDefault();
    startQuote(product);
    router.push("/checkout/configure");
  };

  return (
    <Card className="group overflow-hidden flex flex-col h-full hover:translate-y-[-2px] transition-all duration-300">
      {/* Product Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400">
            <Layers className="w-12 h-12" />
          </div>
        )}

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 items-start">
          <CategoryBadge category={product.category} />
          <MaterialBadge material={product.material} />
        </div>

        <div className="absolute top-3 right-3 z-10">
          <StockBadge status={product.stock_status} />
        </div>

        {/* Custom Print / Certification Overlay Badge */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="bg-black/60 backdrop-blur-md text-white text-[10px] px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#86EFAC]" />
            <span>Custom Branding Ready</span>
          </div>

          {product.available_materials && product.available_materials.length > 1 && (
            <span className="bg-white/90 backdrop-blur-md text-stone-800 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
              +{product.available_materials.length - 1} Materials
            </span>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-4 bg-white">
        <div>
          <Link href={`/product/${product.id}`} className="block group-hover:text-[#2C797F] transition">
            <h3 className="font-display text-base sm:text-lg font-bold text-stone-900 tracking-tight leading-snug line-clamp-2 min-h-[2.75rem]">
              {product.name}
            </h3>
          </Link>
          <p className="text-sm text-stone-600 mt-2 line-clamp-2 leading-relaxed min-h-[2.75rem]">
            {product.description}
          </p>

          {/* Certifications Preview */}
          {product.certifications && product.certifications.length > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">{product.certifications[0]}</span>
            </div>
          )}
        </div>

        {/* MOQ and Indicative Pricing Matrix Preview */}
        <div className="pt-3 border-t border-stone-100 space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-stone-500 font-medium">Indicative Volume Rate:</span>
            <div className="text-right">
              <span className="text-xs text-stone-400 line-through mr-1.5">
                {formatCurrency(product.base_price)}
              </span>
              <span className="font-display text-lg font-extrabold text-[#114C4A]">
                AUD {formatCurrency(lowestTierPrice)}
              </span>
              <span className="text-[11px] text-stone-500 block">per unit (excl. freight &amp; tax)</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs bg-stone-50 px-3 py-2 rounded-xl border border-stone-200/60">
            <span className="text-stone-600 font-medium">Minimum Order (MOQ):</span>
            <strong className="text-stone-900 font-bold">{product.moq.toLocaleString()} units</strong>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Link
            href={`/product/${product.id}`}
            className="w-full inline-flex items-center justify-center text-xs font-semibold px-4 py-2.5 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-50 transition"
          >
            View Product
          </Link>
          <Button
            onClick={handleStartQuote}
            size="sm"
            className="w-full text-xs shadow-sm"
          >
            <span>Request a Quote</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
