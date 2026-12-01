"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { INITIAL_PRODUCTS } from "@/lib/mockData";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Button } from "@/components/ui/Button";
import {
  ArrowRight,
  CheckCircle2,
  Factory,
  Globe2,
  PackageCheck,
  Layers,
  ShieldCheck,
  Store,
  UtensilsCrossed,
  Building2,
  Truck,
  Briefcase,
  FileText,
  Compass,
} from "lucide-react";

type MaterialKey = "jute" | "areca" | "bamboo";

export default function HomePage() {
  const [activeMaterialTab, setActiveMaterialTab] = useState<MaterialKey>("jute");

  const materialCategories: Array<{
    key: MaterialKey;
    name: string;
    subtitle: string;
    description: string;
    material: string;
    customisation: string;
    orderModel: string;
    moq: string;
    imageUrl: string;
    imageAlt: string;
    catalogHref: string;
    indicativeSpec: string;
    indicativeTier: string;
    indicativePrice: string;
    productId: string;
  }> = [
    {
      key: "jute",
      name: "Jute Products",
      subtitle: "Natural Bast Fibre",
      description:
        "Natural fibre solutions for reusable bags, retail packaging, agricultural sacks and branded merchandise.",
      material: "Natural jute & juco fibre blends",
      customisation: "Screen printing, embroidery & custom sizing",
      orderModel: "Wholesale & made-to-order bulk runs",
      moq: "From 500 units",
      imageUrl:
        "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80",
      imageAlt: "Natural woven jute shopping tote bags prepared for retail and wholesale supply",
      catalogHref: "/catalog?material=jute",
      indicativeSpec: "Export-grade shopping / promotional carry tote (Juco / Jute blend)",
      indicativeTier: "5,000+ units",
      indicativePrice: "AUD $2.75 / unit",
      productId: "prod-bag-01",
    },
    {
      key: "areca",
      name: "Areca Palm Leaf",
      subtitle: "Molded Fallen Sheaths",
      description:
        "Rigid, heat-pressed palm leaf dinnerware and bowls engineered for commercial catering and hospitality.",
      material: "Naturally fallen areca palm fronds",
      customisation: "Thermal embossing & custom pack counts",
      orderModel: "Carton and container wholesale supply",
      moq: "From 1,000 units",
      imageUrl:
        "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80",
      imageAlt: "Pressed areca palm leaf plates stacked for food service and hospitality supply",
      catalogHref: "/catalog?material=areca",
      indicativeSpec: "Commercial Areca & Bagasse dinner plate (7\" / 9\" / 10\" formats)",
      indicativeTier: "10,000+ units",
      indicativePrice: "AUD $0.58 / unit",
      productId: "prod-nat-01",
    },
    {
      key: "bamboo",
      name: "Bamboo Solutions",
      subtitle: "Rapidly Renewable Timber & Pulp",
      description:
        "Splinter-free cutlery, food packaging and rigid pulp tableware for hospitality and retail distribution.",
      material: "FSC-sourced MOSO bamboo & pulp",
      customisation: "Laser etching & custom paper sleeves",
      orderModel: "Wholesale & private-label manufacturing",
      moq: "From 2,000 units",
      imageUrl:
        "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=1000&q=80",
      imageAlt: "Natural bamboo cutlery and molded fibre food packaging components",
      catalogHref: "/catalog?material=bamboo",
      indicativeSpec: "Commercial MOSO bamboo cutlery (fork / spoon / serrated knife)",
      indicativeTier: "10,000+ units",
      indicativePrice: "AUD $0.14 / unit",
      productId: "prod-nat-05",
    },
  ];

  const activeMaterial =
    materialCategories.find((m) => m.key === activeMaterialTab) || materialCategories[0];
  const featuredProducts = INITIAL_PRODUCTS.slice(0, 3);

  const capabilities = [
    {
      icon: Compass,
      title: "Product sourcing",
      description:
        "Access to vetted natural materials, qualified manufacturing partners, and commercial product options matched to your specifications.",
    },
    {
      icon: Factory,
      title: "Manufacturing coordination",
      description:
        "Structured support for custom dimensions, material weights, branding methods, pre-production sampling, and production scheduling.",
    },
    {
      icon: PackageCheck,
      title: "Wholesale procurement",
      description:
        "Clear MOQ brackets, volume-based commercial quotations, and consistent supply planning for recurring wholesale programs.",
    },
    {
      icon: Globe2,
      title: "Supply coordination",
      description:
        "End-to-end order visibility, export packaging standards, documentation support, and delivery coordination across destination markets.",
    },
  ];

  const manufacturingSteps = [
    {
      step: "01",
      title: "Product requirements",
      description:
        "Share your target product specifications, dimensions, material preferences, destination market, and estimated order volumes.",
    },
    {
      step: "02",
      title: "Sampling and customisation",
      description:
        "Evaluate physical samples, custom branding methods, print placement, and packaging formats prior to production sign-off.",
    },
    {
      step: "03",
      title: "Production and quality review",
      description:
        "Confirm production schedules, quality inspection criteria, compliance documentation, and agreed commercial terms.",
    },
    {
      step: "04",
      title: "Wholesale fulfilment",
      description:
        "Coordinate export-ready palletisation, freight booking, and scheduled delivery to your warehouse or distribution network.",
    },
  ];

  const industries = [
    {
      icon: Store,
      title: "Retail & Grocery",
      description: "Reusable carrier bags, produce mesh, and checkout packaging built for everyday durability.",
    },
    {
      icon: UtensilsCrossed,
      title: "Food Service & Takeaway",
      description: "Compostable clamshells, bowls, straws, and grease-resistant wraps for commercial kitchens.",
    },
    {
      icon: Building2,
      title: "Hospitality & Catering",
      description: "Areca dinnerware, wooden cutlery, and branded guest packaging for events and venues.",
    },
    {
      icon: Truck,
      title: "Wholesale Distribution",
      description: "Consistent container and pallet supply programs tailored for regional distributors.",
    },
    {
      icon: Briefcase,
      title: "Corporate Procurement",
      description: "Custom-branded event totes, conference merchandise, and ESG-aligned supply programs.",
    },
  ];

  return (
    <div className="flex flex-col gap-16 sm:gap-20 lg:gap-24 pb-20 lg:pb-24">
      {/* 01 · HERO SECTION */}
      <section className="relative pt-10 sm:pt-14 pb-12 sm:pb-16 bg-gradient-to-b from-white via-[#F4F8F7] to-[#F4F8F7] border-b border-stone-200/70">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Global Commercial Proposition */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#2C797F]">
                  Global B2B Sustainable Supply
                </span>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#152423] tracking-tight leading-[1.08]">
                  Sustainable Materials.{" "}
                  <span className="text-[#114C4A]">Reliable Manufacturing.</span>{" "}
                  Global Supply.
                </h1>
              </div>

              <p className="text-base sm:text-[17px] text-stone-600 leading-relaxed max-w-2xl">
                Greenwave Enterprise connects businesses with sustainable material solutions through manufacturing partnerships, responsible sourcing and wholesale supply. From product development and custom branding to bulk procurement and distribution, we help businesses build dependable supply chains.
              </p>

              {/* Primary & Secondary Commercial CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link href="/#quote">
                  <Button size="lg" className="text-sm font-semibold px-7">
                    <span>Request a Quote</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>

                <Link href="/catalog">
                  <Button
                    variant="outline"
                    size="lg"
                    className="text-sm font-semibold bg-white hover:bg-stone-50 px-6"
                  >
                    <span>Explore Products</span>
                  </Button>
                </Link>

                <Link
                  href="/checkout/configure"
                  className="text-sm font-semibold text-[#114C4A] hover:underline px-2 py-2"
                >
                  Configure Custom Order →
                </Link>
              </div>

              {/* Substantiated Commercial Capability Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6 border-t border-stone-200/90">
                <div>
                  <strong className="font-display text-sm sm:text-base font-bold text-[#152423] block">
                    Manufacturing &amp; Sourcing
                  </strong>
                  <span className="text-xs text-stone-600 block mt-0.5">
                    Partner production &amp; vetted suppliers
                  </span>
                </div>
                <div>
                  <strong className="font-display text-sm sm:text-base font-bold text-[#152423] block">
                    Custom Branding
                  </strong>
                  <span className="text-xs text-stone-600 block mt-0.5">
                    Sizing, finishes &amp; private label
                  </span>
                </div>
                <div>
                  <strong className="font-display text-sm sm:text-base font-bold text-[#152423] block">
                    Bulk Wholesale
                  </strong>
                  <span className="text-xs text-stone-600 block mt-0.5">
                    MOQ-tiered commercial quotes
                  </span>
                </div>
                <div>
                  <strong className="font-display text-sm sm:text-base font-bold text-[#152423] block">
                    Global Supply
                  </strong>
                  <span className="text-xs text-stone-600 block mt-0.5">
                    International &amp; regional delivery
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Showcase & Compact Capabilities Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-stone-200 shadow-lg overflow-hidden">
                <div className="relative aspect-[16/10] w-full bg-stone-100">
                  <Image
                    src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"
                    alt="Sustainable woven jute bags and natural packaging products for B2B wholesale supply"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1A1A]/75 via-[#0E1A1A]/15 to-transparent flex flex-col justify-end p-5 text-white">
                    <span className="text-xs font-semibold text-[#86EFAC] uppercase tracking-wider">
                      Commercial Supply &amp; Custom Production
                    </span>
                    <p className="font-display text-lg font-bold mt-0.5">
                      Natural Fibre Bags, Tableware &amp; Packaging
                    </p>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-500">
                    <span>Supply Scope</span>
                    <span className="text-[#114C4A]">B2B Direct</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 text-sm text-stone-700">
                    <div className="flex items-center justify-between py-2 border-b border-stone-100">
                      <span className="text-stone-500">Core Materials</span>
                      <span className="font-semibold text-stone-900">Jute, Areca, Bamboo, Starch</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-stone-100">
                      <span className="text-stone-500">Order Models</span>
                      <span className="font-semibold text-stone-900">Wholesale &amp; Custom Manufacturing</span>
                    </div>
                    <div className="flex items-center justify-between py-1">
                      <span className="text-stone-500">Commercial Support</span>
                      <span className="font-semibold text-stone-900">Sampling, Specs &amp; RFQ Pricing</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · CAPABILITIES SECTION */}
      <section id="about" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full space-y-10">
        <div className="max-w-2xl space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F]">
            Procurement &amp; Supply Capabilities
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#152423] tracking-tight">
            A more connected approach to procurement
          </h2>
          <p className="text-base text-stone-600 leading-relaxed">
            Built for international buyers, hospitality groups, and wholesale distributors seeking consistent material quality and reliable production coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="bg-white p-6 rounded-2xl border border-stone-200/90 shadow-xs space-y-3 flex flex-col"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F4F8F7] border border-[#114C4A]/15 text-[#114C4A] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-stone-900">
                  {cap.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 03 · PRODUCT & MATERIAL CATEGORIES */}
      <section id="materials" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F]">
              Material Portfolio
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#152423] tracking-tight">
              Natural Materials for Commercial Supply
            </h2>
            <p className="text-base text-stone-600 leading-relaxed">
              Explore our core product families engineered from renewable plant fibres and agricultural byproducts.
            </p>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#114C4A] hover:underline shrink-0"
          >
            <span>Browse Full Product Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3 Material Cards with Consistent Image Heights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {materialCategories.map((mat) => (
            <div
              key={mat.key}
              className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full bg-stone-100">
                <Image
                  src={mat.imageUrl}
                  alt={mat.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="object-cover"
                />
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#2C797F]">
                      {mat.subtitle}
                    </span>
                    <h3 className="font-display text-xl font-bold text-stone-900 mt-0.5">
                      {mat.name}
                    </h3>
                  </div>

                  <p className="text-sm text-stone-600 leading-relaxed">
                    {mat.description}
                  </p>

                  <dl className="space-y-2 pt-3 border-t border-stone-100 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                      <div>
                        <dt className="inline font-semibold text-stone-800">Material: </dt>
                        <dd className="inline text-stone-600">{mat.material}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                      <div>
                        <dt className="inline font-semibold text-stone-800">Customisation: </dt>
                        <dd className="inline text-stone-600">{mat.customisation}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#114C4A] shrink-0 mt-0.5" />
                      <div>
                        <dt className="inline font-semibold text-stone-800">Order model: </dt>
                        <dd className="inline text-stone-600">{mat.orderModel}</dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-600">
                    <span>Typical MOQ</span>
                    <strong className="text-stone-900 font-semibold">{mat.moq}</strong>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={mat.catalogHref}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#114C4A] hover:underline"
                    >
                      <span>Explore {mat.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/#quality"
                      className="text-xs font-medium text-stone-500 hover:text-stone-800"
                    >
                      Specifications
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Material Specification & Indicative Pricing Explorer */}
        <div className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
            <div>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Indicative Volume Specification Preview
              </h3>
              <p className="text-sm text-stone-600 mt-0.5">
                Compare indicative ex-factory unit rates by material family. Formal pricing is confirmed per specification and destination.
              </p>
            </div>
            <div className="inline-flex p-1 bg-stone-100 rounded-xl shrink-0">
              {materialCategories.map((mat) => (
                <button
                  key={mat.key}
                  type="button"
                  onClick={() => setActiveMaterialTab(mat.key)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    activeMaterialTab === mat.key
                      ? "bg-[#114C4A] text-white shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {mat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2C797F]">
                Indicative Product Specification
              </span>
              <p className="text-sm font-medium text-stone-900">
                {activeMaterial.indicativeSpec}
              </p>
              <p className="text-xs text-stone-500">
                Excludes international freight, import duties, and local taxes. Quote validity subject to confirmed artwork and volume.
              </p>
            </div>

            <div className="md:col-span-4 grid grid-cols-2 gap-4 bg-[#F4F8F7] p-4 rounded-xl border border-stone-200/70 text-sm">
              <div>
                <span className="text-xs text-stone-500 block">Indicative Tier</span>
                <strong className="text-stone-900 font-semibold">{activeMaterial.indicativeTier}</strong>
              </div>
              <div>
                <span className="text-xs text-stone-500 block">Indicative Unit Rate</span>
                <strong className="text-[#114C4A] font-bold">{activeMaterial.indicativePrice}</strong>
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col gap-2">
              <Link
                href={`/product/${activeMaterial.productId}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#114C4A] hover:bg-[#0C3E3B] text-white text-xs font-semibold transition"
              >
                <span>View Tier Options</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/#quote"
                className="inline-flex items-center justify-center px-4 py-2 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-semibold transition"
              >
                Request Formal RFQ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · CUSTOM MANUFACTURING WORKFLOW */}
      <section id="manufacturing" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full">
        <div className="rounded-3xl p-8 sm:p-12 lg:p-14 bg-[#0E1A1A] text-white relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#86EFAC]">
                  Custom Manufacturing &amp; Private Label
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                  From product brief to production
                </h2>
                <p className="text-stone-300 text-base leading-relaxed max-w-2xl">
                  Whether you are developing branded retail packaging or custom-dimension food service ware, our team coordinates material selection, sampling, quality assurance, and wholesale fulfilment.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {manufacturingSteps.map((item) => (
                  <div
                    key={item.step}
                    className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2"
                  >
                    <span className="text-xs font-bold text-[#86EFAC] font-mono">
                      STEP {item.step}
                    </span>
                    <h3 className="font-display text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-stone-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3.5 items-center">
                <Link href="/checkout/configure">
                  <Button variant="accent" size="lg" className="text-sm font-semibold">
                    <span>Start Custom Quote Configuration</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>
                <Link
                  href="/#quote"
                  className="text-sm font-semibold text-stone-200 hover:text-white px-3 py-2"
                >
                  Request Pre-Production Sample →
                </Link>
              </div>
            </div>

            {/* Right Column: Specification & Sampling Summary */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#152423] border border-white/15 overflow-hidden shadow-xl">
                <div className="relative aspect-[16/10] w-full bg-stone-900">
                  <Image
                    src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80"
                    alt="Custom-branded natural fibre bags and commercial wholesale manufacturing finish"
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#86EFAC]">
                      Manufacturing Specifications
                    </span>
                    <h3 className="font-display text-lg font-bold text-white mt-0.5">
                      Customisation &amp; Quality Control
                    </h3>
                  </div>

                  <ul className="space-y-2.5 text-sm text-stone-300">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0 mt-0.5" />
                      <span>Water-based screen printing, thermal embossing, and CO2 laser etching</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0 mt-0.5" />
                      <span>Pre-production physical samples and artwork proof sign-off</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0 mt-0.5" />
                      <span>Custom carton labelling, palletisation, and export packing lists</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 · FEATURED PRODUCTS & WHOLESALE SOLUTIONS */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F]">
              Wholesale Catalog
            </span>
            <h2 className="font-display text-3xl font-extrabold text-[#152423] tracking-tight">
              Featured Products &amp; Wholesale Solutions
            </h2>
            <p className="text-sm text-stone-600">
              Indicative commercial catalog pricing in AUD (excluding freight &amp; local taxes). Final volume pricing and lead times are confirmed on quote.
            </p>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#114C4A] hover:underline shrink-0"
          >
            <span>Explore All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 06 · INDUSTRIES SERVED */}
      <section id="industries" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F]">
            Commercial Sectors
          </span>
          <h2 className="font-display text-3xl font-extrabold text-[#152423] tracking-tight">
            Solutions for commercial buyers
          </h2>
          <p className="text-base text-stone-600">
            Tailored material specifications, pack sizes, and bulk order support for diverse commercial supply chains.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {industries.map((ind) => {
            const Icon = ind.icon;
            return (
              <div
                key={ind.title}
                className="bg-white p-5 rounded-2xl border border-stone-200/90 space-y-2.5"
              >
                <div className="w-9 h-9 rounded-lg bg-[#F4F8F7] text-[#114C4A] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base font-bold text-stone-900">
                  {ind.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {ind.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 07 · QUALITY DOCUMENTATION & GLOBAL SUPPLY CAPABILITIES */}
      <section id="quality" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full space-y-10">
        {/* Quality & Sustainability Documentation */}
        <div className="bg-white rounded-2xl border border-stone-200/90 p-7 sm:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-100 pb-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F]">
                Quality &amp; Sustainability
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#152423]">
                Materials, Quality &amp; Documentation
              </h2>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                Technical data sheets, material declarations, and test documentation are provided alongside commercial quotations to support buyer compliance reviews.
              </p>
            </div>
            <Link
              href="/#quote"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#114C4A] hover:underline shrink-0"
            >
              <FileText className="w-4 h-4" />
              <span>Request Technical Documentation</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-[#F4F8F7] border border-stone-200/70 space-y-2">
              <div className="flex items-center gap-2 text-[#114C4A] font-semibold text-sm">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Compostability Standards</span>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                Selected biopolymer and molded-fibre lines align with AS 5810 home compostable and AS 4736 commercial composting specifications.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#F4F8F7] border border-stone-200/70 space-y-2">
              <div className="flex items-center gap-2 text-[#114C4A] font-semibold text-sm">
                <Layers className="w-4 h-4 shrink-0" />
                <span>Responsible Forestry &amp; Fibres</span>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                Natural bast fibres, agricultural palm sheaths, and FSC-sourced bamboo inputs selected for renewability and structural performance.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#F4F8F7] border border-stone-200/70 space-y-2">
              <div className="flex items-center gap-2 text-[#114C4A] font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Food-Contact &amp; PFAS-Free</span>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                Food-service tableware and wraps manufactured without intentionally added PFAS or petrochemical plasticizers, with spec sheets available per SKU.
              </p>
            </div>
          </div>
        </div>

        {/* Sourcing, Supply & Distribution */}
        <div id="supply" className="bg-white rounded-2xl border border-stone-200/90 p-7 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2C797F]">
              Operating Model
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#152423]">
              Sourcing, Supply &amp; Distribution
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Structured to support international commercial buyers as well as regional wholesale distribution across Australia and the wider APAC region.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-stone-200 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2C797F]">
                01 · Manufacturing
              </span>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Production Partnerships
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Coordinated manufacturing capacity for custom-branded bags, molded palm leaf dinnerware, and bamboo food-service lines with pre-shipment quality inspection.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-stone-200 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2C797F]">
                02 · Sourcing
              </span>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Material &amp; Supplier Coordination
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Consolidated sourcing across natural fibre mills and specialist converters so commercial buyers manage one accountable supply partner.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-stone-200 space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2C797F]">
                03 · Distribution
              </span>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Global &amp; Regional Delivery
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Flexible FOB, CIF, and port-to-warehouse delivery options coordinated per destination market, including dedicated support for Australian commercial buyers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 08 · FINAL CONVERSION / BUSINESS QUOTE SECTION */}
      <section id="quote" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 w-full">
        <div className="p-8 sm:p-12 lg:p-14 rounded-3xl bg-gradient-to-tr from-[#114C4A] to-[#0C3E3B] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#86EFAC]">
              Commercial Enquiries &amp; RFQ
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Let&apos;s Build Your Supply Solution.
            </h2>
            <p className="text-stone-200 text-sm sm:text-base leading-relaxed">
              Tell us about your product requirements, target volumes and destination market. Our team can help you explore suitable materials, manufacturing options and wholesale supply arrangements.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
            <Link href="/checkout/configure">
              <Button variant="accent" size="lg" className="w-full sm:w-auto text-sm font-semibold px-6">
                <span>Request a Business Quote</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Link href="/catalog">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto text-sm font-semibold text-white border-white/40 hover:bg-white/10 px-6"
              >
                <span>Explore Products</span>
              </Button>
            </Link>
            <Link
              href="/register"
              className="text-center text-sm font-medium text-[#86EFAC] hover:underline px-2 py-2"
            >
              Register B2B Account →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
