"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MaterialBadge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { 
  Leaf, 
  ShieldCheck, 
  Truck, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  UploadCloud, 
  BarChart3, 
  Award,
  Factory,
  Building2,
  Check,
  Layers,
  ArrowUpRight,
  Calculator,
  Lock,
  Globe2,
  FileCheck2,
  ChevronRight,
  TrendingDown
} from "lucide-react";

export default function HomePage() {
  const [activeMaterialTab, setActiveMaterialTab] = useState<"jute" | "areca" | "bamboo">("jute");

  const materialHeroSpecs = {
    jute: {
      title: "100% Export-Grade Golden Jute",
      tagline: "Natural bast fiber harvested from rain-fed river basins",
      moq: "500 units",
      volumePrice: "$3.65 / unit (at 5,000+ units)",
      basePrice: "$5.50",
      savings: "Save 34%",
      imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80",
      certification: "100% Home Compostable in 90 Days",
      strength: "Tested to 20kg tensile load",
      branding: "Water-based silkscreen & metallic discharge print",
      bestFor: "Supermarket chains, retail packaging, corporate gifting, boutique wineries",
      targetProductId: "a1111111-1111-1111-1111-111111111111",
    },
    areca: {
      title: "Naturally Fallen Areca Palm Leaf",
      tagline: "Heat-pressed sheaths with zero synthetic glues or wax linings",
      moq: "1,000 units",
      volumePrice: "$0.52 / unit (at 25,000+ units)",
      basePrice: "$0.85",
      savings: "Save 39%",
      imageUrl: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80",
      certification: "AS 5810 Certified Australian Home Compostable",
      strength: "Oven safe up to 200°C • Microwave & freezer safe",
      branding: "Thermal laser embossing & food-grade hot stamping",
      bestFor: "Commercial caterers, eco-resorts, Australian festival venues, food trucks",
      targetProductId: "a2222222-2222-2222-2222-222222222222",
    },
    bamboo: {
      title: "Rapidly Renewable MOSO Bamboo & Pulp",
      tagline: "Hardwood alternative harvesting every 3-5 years without deforestation",
      moq: "750 units",
      volumePrice: "$0.88 / unit (at 10,000+ units)",
      basePrice: "$1.40",
      savings: "Save 37%",
      imageUrl: "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=1000&q=80",
      certification: "FSC® Certified • 100% PFAS-Free Lab Verified",
      strength: "Mechanical buffing for splinter-free food-safe finish",
      branding: "Precision CO2 laser engraving & unbleached cotton sleeves",
      bestFor: "Hospitality chains, wholesale food packaging, airline catering, quick-service dining",
      targetProductId: "a3333333-3333-3333-3333-333333333333",
    },
  };

  const activeSpec = materialHeroSpecs[activeMaterialTab];
  const featuredProducts = INITIAL_PRODUCTS.slice(0, 3);

  return (
    <div className="flex flex-col gap-24 pb-24 overflow-hidden">
      {/* 1. HERO SECTION: ENTERPRISE PROCUREMENT ENGINE */}
      <section className="relative pt-8 sm:pt-14 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Ambient brand radial glows matching logo colors */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1600px] h-[520px] bg-gradient-to-b from-[#2C797F]/15 via-[#557C47]/10 to-transparent -z-10 blur-3xl pointer-events-none" />

        <div className="max-w-[1600px] mx-auto space-y-12">
          {/* Top Supply Chain & Accreditation Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 pb-4 text-xs text-stone-600">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50/90 text-[#114C4A] font-bold text-[11px] border border-[#2C797F]/30 shadow-xs">
                <Image src="/images/greenwave-emblem.png" alt="Emblem" width={18} height={18} className="w-4 h-4 object-contain inline-block" />
                <span>Greenwave Enterprise Australia</span>
              </span>
              <span className="hidden sm:inline text-stone-400">•</span>
              <span className="hidden sm:inline font-medium text-stone-700">
                Direct Port Dispatch: Port Botany (NSW), Melbourne (VIC), Brisbane (QLD)
              </span>
            </div>
            <div className="flex items-center gap-3 text-stone-500 font-mono text-[11px]">
              <span>ABN: 51 824 753 556</span>
              <span>•</span>
              <span className="text-[#114C4A] font-bold">AS 5810 Certified</span>
            </div>
          </div>

          {/* Main Hero Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: PRD Core Value Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F] block">
                  B2B Bulk Procurement & Sustainable Manufacturing
                </span>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-[#152423] tracking-tight leading-[1.08]">
                  Connecting Sustainable Factories to{" "}
                  <span className="text-[#114C4A] relative inline-block">
                    Australian Enterprises.
                    <span className="absolute bottom-1.5 left-0 w-full h-3 bg-gradient-to-r from-[#2C797F]/25 to-[#557C47]/25 -z-10 -rotate-1 rounded" />
                  </span>
                </h1>
              </div>

              <p className="text-base sm:text-lg text-stone-600 leading-relaxed font-sans max-w-3xl">
                The dedicated procurement platform bridging the gap between natural raw biomass manufacturing and Australian commercial distributors. Direct bulk ordering of certified <strong>Jute</strong>, <strong>Areca palm leaf</strong>, and <strong>Bamboo</strong> materials with bespoke brand print uploading and transparent port freight tracking.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link href="/catalog">
                  <Button size="lg" className="shadow-lg shadow-[#114C4A]/20 text-sm font-bold">
                    <span>Explore Wholesale Catalog</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>

                <Link href="/checkout/configure">
                  <Button variant="outline" size="lg" className="text-sm font-semibold bg-white/70 hover:bg-white">
                    <Sparkles className="w-4 h-4 text-[#114C4A]" />
                    <span>Launch Customization Engine</span>
                  </Button>
                </Link>

                <Link href="/register" className="text-xs font-bold text-[#114C4A] hover:underline px-2 py-1">
                  Apply for Wholesale ABN Account →
                </Link>
              </div>

              {/* PRD Success Metrics Row */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-stone-200/80">
                <div>
                  <div className="flex items-baseline gap-1">
                    <strong className="font-display text-2xl sm:text-3xl font-black text-[#114C4A]">
                      100%
                    </strong>
                  </div>
                  <span className="text-xs text-stone-600 font-semibold block mt-0.5">Natural Raw Biomass</span>
                  <span className="text-[10px] text-stone-400 block">Jute, Areca & Bamboo</span>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <strong className="font-display text-2xl sm:text-3xl font-black text-[#114C4A]">
                      Up to 39%
                    </strong>
                  </div>
                  <span className="text-xs text-stone-600 font-semibold block mt-0.5">Volume Tier Savings</span>
                  <span className="text-[10px] text-stone-400 block">Auto-locked at checkout</span>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <strong className="font-display text-2xl sm:text-3xl font-black text-[#114C4A]">
                      Strict RLS
                    </strong>
                  </div>
                  <span className="text-xs text-stone-600 font-semibold block mt-0.5">Client Data Isolation</span>
                  <span className="text-[10px] text-stone-400 block">PostgreSQL tenant security</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive B2B Procurement Specimen Card */}
            <div className="lg:col-span-5">
              <div className="glass-panel p-6 rounded-3xl border border-stone-200 shadow-xl bg-white/95 space-y-5">
                {/* Specimen Header & Interactive Material Switcher */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                      Interactive Specimen Matrix
                    </span>
                    <span className="text-xs font-semibold text-[#114C4A] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#86EFAC]" />
                      <span>Live Volume Brackets</span>
                    </span>
                  </div>

                  {/* Material Switcher Tabs */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-100/90 rounded-2xl">
                    {(["jute", "areca", "bamboo"] as const).map((mat) => (
                      <button
                        key={mat}
                        onClick={() => setActiveMaterialTab(mat)}
                        className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all capitalize ${
                          activeMaterialTab === mat
                            ? "bg-[#114C4A] text-white shadow-sm"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        {mat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Specimen Visual & Badges */}
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-stone-100 group">
                  <Image
                    src={activeSpec.imageUrl}
                    alt={activeSpec.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 500px"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-5 text-white">
                    <span className="text-[10px] text-[#86EFAC] font-bold uppercase tracking-wider">
                      {activeSpec.tagline}
                    </span>
                    <strong className="font-display text-lg font-bold mt-0.5 leading-snug">
                      {activeSpec.title}
                    </strong>
                    <span className="text-xs text-stone-300 mt-1 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#86EFAC]" />
                      <span>{activeSpec.certification}</span>
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-white text-[10px] font-bold">
                    {activeSpec.savings}
                  </div>
                </div>

                {/* Live Volume Pricing Matrix Breakdown */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2.5 text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="text-stone-500 font-medium">Standard Factory MOQ:</span>
                    <strong className="text-stone-900 font-bold">{activeSpec.moq}</strong>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-stone-500 font-medium">Wholesale Pricing:</span>
                    <div className="text-right">
                      <span className="line-through text-stone-400 mr-1.5">{activeSpec.basePrice}</span>
                      <strong className="font-display text-sm font-extrabold text-[#114C4A]">
                        {activeSpec.volumePrice}
                      </strong>
                    </div>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-stone-200 text-stone-600">
                    <span>Bespoke Branding:</span>
                    <span className="font-medium text-stone-900 text-right">{activeSpec.branding}</span>
                  </div>
                </div>

                {/* Quick Link to Product Details */}
                <Link
                  href={`/product/${activeSpec.targetProductId}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#114C4A] hover:bg-[#0C3E3B] text-white text-xs font-bold shadow-md transition"
                >
                  <span>Configure {activeMaterialTab.toUpperCase()} Bulk Quote</span>
                  <ArrowRight className="w-4 h-4 text-[#86EFAC]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THE THREE NATURAL CORE BIOMASS MATERIALS (PRD SECTION 1 & 4) */}
      <section id="materials" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A]">
            PRD Material Specifications
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F2937] tracking-tight">
            Certified Australian Biodegradable Standards
          </h2>
          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Eliminating fossil-fuel derived plastics with 100% natural, rapidly renewable plant fibers. Validated to meet AS 5810 Australian composting and quarantine standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Material 1: Jute */}
          <Card className="p-8 rounded-3xl border border-stone-200/80 hover:border-amber-400/80 transition duration-300 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center font-display font-black text-xl shadow-sm">
                J
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                  The Golden Fiber
                </span>
                <h3 className="font-display text-2xl font-bold text-stone-900 mt-0.5">
                  100% Golden Jute
                </h3>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Export-grade Corchorus olitorius bast fiber cultivated in rain-fed alluvial soils. Features massive tensile load capacities (up to 20kg), reinforced padded cotton webbing handles, and water-resistant plant-based interior laminations.
              </p>

              <div className="space-y-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>100% Home compostable in 90 days</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>Precision silkscreen & water-based pigment branding</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>Standard bulk cartons: 100–250 units / palletized</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-stone-900">MOQ: 500 units</span>
              <Link
                href="/catalog?material=jute"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#114C4A] hover:underline"
              >
                <span>View Jute Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>

          {/* Material 2: Areca */}
          <Card className="p-8 rounded-3xl border border-stone-200/80 hover:border-emerald-400/80 transition duration-300 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#114C4A] flex items-center justify-center font-display font-black text-xl shadow-sm">
                A
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                  Naturally Shed Leaves
                </span>
                <h3 className="font-display text-2xl font-bold text-stone-900 mt-0.5">
                  Areca Palm Leaf
                </h3>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Cooperative-harvested naturally fallen palm fronds. Washed in mountain spring water, sanitized, and steam-pressed without any synthetic binders, glue, or chemical treatments. 100% leak-proof for hot curries, soups, and heavy dinners.
              </p>

              <div className="space-y-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>AS 5810 Australian Home Compostable Certified</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>Oven-safe up to 200°C for 45 minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>Zero trees cut down; 100% agricultural byproduct</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-stone-900">MOQ: 1,000 units</span>
              <Link
                href="/catalog?material=areca"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#114C4A] hover:underline"
              >
                <span>View Areca Plates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>

          {/* Material 3: Bamboo */}
          <Card className="p-8 rounded-3xl border border-stone-200/80 hover:border-lime-400/80 transition duration-300 flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-lime-100 text-lime-900 flex items-center justify-center font-display font-black text-xl shadow-sm">
                B
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-lime-800 tracking-wider">
                  Fastest Growing Biomass
                </span>
                <h3 className="font-display text-2xl font-bold text-stone-900 mt-0.5">
                  MOSO Bamboo & Pulp
                </h3>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Harvested from sustainably managed bamboo plantations without root destruction. Converted into splinter-free commercial cutlery, food packaging, and rigid takeaway bowls without synthetic plastic lining or harmful PFAS chemicals.
              </p>

              <div className="space-y-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>FSC® Chain-of-Custody Certified</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>Precision CO2 laser branding & custom etching</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0" />
                  <span>Rigid unbleached bamboo pulp lids and containers</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-stone-900">MOQ: 750 units</span>
              <Link
                href="/catalog?material=bamboo"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#114C4A] hover:underline"
              >
                <span>View Bamboo Solutions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* 3. OPERATIONAL SIMPLICITY: ELIMINATING PROCUREMENT FATIGUE (PRD GOAL #2) */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-stone-200/80 shadow-sm space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A]">
              Operational Simplicity vs Procurement Fatigue
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              Engineered to Solve Australian Enterprise Procurement Friction
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Australian distributors and commercial buyers face fragmented brokers, opaque margins, and uncertain customs compliance when sourcing eco-materials. Greenwave Enterprise provides a transparent, single-source procurement portal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            {/* Traditional Broker Friction */}
            <div className="p-6 rounded-2xl bg-stone-100/70 border border-stone-200 space-y-4">
              <div className="flex items-center gap-2 text-stone-800 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-stone-300 text-stone-700 flex items-center justify-center text-xs font-black">
                  ✕
                </span>
                <span>Traditional Wholesale & Broker Sourcing</span>
              </div>
              <ul className="space-y-2 text-xs text-stone-600">
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>Multiple middleman markups inflating unit prices by 40–80%.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>Manual email chains for vector proofs leading to production delays.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>Uncertain quarantine clearance at Australian ports (DAFF biosecurity risks).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>Zero visibility into manufacturing runs and local freight dispatch.</span>
                </li>
              </ul>
            </div>

            {/* The Greenwave Enterprise Portal */}
            <div className="p-6 rounded-2xl bg-emerald-50/80 border-2 border-emerald-300 space-y-4">
              <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-[#114C4A] text-white flex items-center justify-center text-xs font-black">
                  ✓
                </span>
                <span>The Greenwave Enterprise Digital Portal</span>
              </div>
              <ul className="space-y-2 text-xs text-emerald-950 font-medium">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                  <span>Direct factory volume tiering auto-calculated with MOQ thresholds.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                  <span>In-flow vector artwork uploading to private Supabase Storage buckets.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                  <span>Pre-cleared Australian biosecurity certification with AS 5810 compliance.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                  <span>Live 4-phase tracking: Review ➔ Manufacturing ➔ Freight ➔ Delivered.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BESPOKE CUSTOMIZATION ENGINE SHOWCASE (PRD GOAL #4) */}
      <section id="custom-manufacturing" className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="glass-dark rounded-3xl p-8 sm:p-14 relative overflow-hidden shadow-2xl bg-[#1F2937] text-white">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#114C4A]/30 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#86EFAC]/20 text-[#86EFAC] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Bespoke Product Fulfillment</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
                Your Brand On Certified Sustainable Materials.
              </h2>
              <p className="text-stone-300 text-sm leading-relaxed max-w-xl">
                Upload proprietary enterprise vector logos, silkscreen artwork, or hot-stamp guidelines directly during quote configuration. Our technicians prepare precision proofs with eco-friendly water-based pigments and laser engraving.
              </p>

              {/* 3-Step Linear Pipeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center font-display font-bold text-xs text-[#86EFAC]">
                    01
                  </div>
                  <strong className="block text-sm font-bold text-white pt-1">Volume Tier Lock</strong>
                  <span className="text-[11px] text-stone-400 block">Automatic MOQ & volume discount calculation</span>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center font-display font-bold text-xs text-[#86EFAC]">
                    02
                  </div>
                  <strong className="block text-sm font-bold text-white pt-1">Vector Ingestion</strong>
                  <span className="text-[11px] text-stone-400 block">Isolated Supabase storage under strict RLS</span>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center font-display font-bold text-xs text-[#86EFAC]">
                    03
                  </div>
                  <strong className="block text-sm font-bold text-white pt-1">Factory Pressing</strong>
                  <span className="text-[11px] text-stone-400 block">Eco inks & end-to-end freight visibility</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-4 items-center">
                <Link href="/checkout/configure">
                  <Button variant="accent" size="lg" className="text-xs sm:text-sm font-bold">
                    <span>Open Customization Engine</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <span className="text-xs text-stone-400">Supported: SVG, AI, EPS, PDF, high-res PNG</span>
              </div>
            </div>

            {/* Right: Digital Proof Specimen Preview */}
            <div className="lg:col-span-5">
              <div className="p-6 rounded-2xl bg-stone-900/90 border border-white/20 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs">
                  <span className="text-stone-400 uppercase font-bold tracking-wider">
                    Digital Proof Inspection
                  </span>
                  <span className="text-[#86EFAC] font-mono">Proof Spec #GW-8821</span>
                </div>

                <div className="aspect-[4/3] rounded-xl bg-black/60 border border-white/10 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#114C4A] to-[#16625E] flex items-center justify-center mb-3 shadow-lg">
                    <Leaf className="w-10 h-10 text-[#86EFAC]" />
                  </div>
                  <strong className="font-display text-base tracking-wider text-white">
                    CLIENT BRAND EMBLEM
                  </strong>
                  <span className="text-[11px] text-[#86EFAC] mt-1 font-mono">
                    Water-Based Ink • Pantones: 3435C / 360C
                  </span>
                  <div className="absolute bottom-2 right-2 text-[9px] text-stone-500 font-mono">
                    Bleed: 15mm • Vector Verified
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-400">
                  <span>Customization Adoption Rate: <strong>94%</strong></span>
                  <span className="text-emerald-400">Zero Setup Fees for Bulk POs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HIGH-DEMAND WHOLESALE BATCHES */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A]">
              High Demand Batches
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              Featured B2B Wholesale Inventory
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm mt-1">
              Direct factory procurement ready for Australian port dispatch. Volume pricing auto-calculated with MOQ brackets.
            </p>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#114C4A] hover:underline shrink-0"
          >
            <span>Explore All Products in Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. AUSTRALIAN SUPPLY CHAIN & NATIONWIDE FREIGHT LOGISTICS */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-stone-200/80 space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#114C4A]">
              National Freight Infrastructure
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
              Direct Port-to-Warehouse Logistics Across Australia
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Every shipment is palletized to Australian logistics standards with high-clearance loading dock coordination. Synchronized with StarTrack, Toll, and Australia Post B2B carrier manifests.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center font-bold">
                NSW
              </div>
              <strong className="block text-sm font-bold text-stone-900">Sydney Central Terminal</strong>
              <p className="text-xs text-stone-500 leading-relaxed">
                Port Botany direct container deconsolidation. Express pallet freight to Greater Sydney, Newcastle & Wollongong.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center font-bold">
                VIC
              </div>
              <strong className="block text-sm font-bold text-stone-900">Melbourne Hub</strong>
              <p className="text-xs text-stone-500 leading-relaxed">
                Port of Melbourne intermodal connection servicing Victoria, Geelong, and direct rail link to Adelaide (SA).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center font-bold">
                QLD
              </div>
              <strong className="block text-sm font-bold text-stone-900">Brisbane Logistics Center</strong>
              <p className="text-xs text-stone-500 leading-relaxed">
                Port of Brisbane distribution hub servicing South East Queensland, Gold Coast, Sunshine Coast, and regional QLD.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#114C4A] flex items-center justify-center font-bold">
                WA
              </div>
              <strong className="block text-sm font-bold text-stone-900">Perth & Regional</strong>
              <p className="text-xs text-stone-500 leading-relaxed">
                Fremantle maritime dispatch and direct road express servicing Western Australia commercial food & wine enterprises.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ENTERPRISE PARTNERSHIP CTA BANNER */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="p-10 sm:p-14 rounded-3xl bg-gradient-to-tr from-[#114C4A] to-[#0C3E3B] text-white flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          <div className="space-y-3 relative z-10 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#86EFAC]">
              Verified B2B Procurement
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white tracking-tight">
              Ready to Upgrade Your Enterprise Packaging?
            </h2>
            <p className="text-stone-200 text-xs sm:text-sm leading-relaxed">
              Open an Australian wholesale buyer account today. Enjoy Net-30 credit invoicing, direct factory bulk pricing tiers, and customized vector printing.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 relative z-10 shrink-0">
            <Link href="/register">
              <Button variant="accent" size="lg" className="w-full text-xs font-bold shadow-lg">
                <span>Apply for Wholesale Account</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link href="/catalog">
              <Button variant="outline" size="lg" className="w-full text-xs font-semibold text-white border-white/40 hover:bg-white/10">
                <span>View Products</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
