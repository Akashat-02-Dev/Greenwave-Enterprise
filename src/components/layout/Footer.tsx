"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Award, CheckCircle2, Shield, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0E1A1A] text-stone-300 font-sans border-t border-[#114C4A]/30">
      {/* Standards & Quality Assurance Bar */}
      <div className="bg-[#0A1414] py-6 border-b border-[#114C4A]/20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left sm:text-center">
            <Link
              href="/#quality"
              className="flex items-center sm:justify-center gap-2.5 text-xs sm:text-sm text-stone-300 font-medium hover:text-white transition"
            >
              <Award className="w-4 h-4 text-[#57B2B7] shrink-0" />
              <span>Compostable Material Standards (AS 5810)</span>
            </Link>
            <Link
              href="/#quality"
              className="flex items-center sm:justify-center gap-2.5 text-xs sm:text-sm text-stone-300 font-medium hover:text-white transition"
            >
              <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span>FSC® Chain-of-Custody Documentation</span>
            </Link>
            <Link
              href="/#quality"
              className="flex items-center sm:justify-center gap-2.5 text-xs sm:text-sm text-stone-300 font-medium hover:text-white transition"
            >
              <Shield className="w-4 h-4 text-[#57B2B7] shrink-0" />
              <span>PFAS-Free &amp; Food-Contact Specifications</span>
            </Link>
            <Link
              href="/#supply"
              className="flex items-center sm:justify-center gap-2.5 text-xs sm:text-sm text-stone-300 font-medium hover:text-white transition"
            >
              <Globe className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span>International Wholesale &amp; Supply Coordination</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Company Overview */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="horizontal" theme="dark" size="md" href="/" subtitle="Global Sustainable Supply" />
            <p className="text-sm text-stone-400 leading-relaxed max-w-md">
              Greenwave Enterprise connects global buyers, hospitality groups, and wholesale distributors with manufacturing partnerships and responsible sourcing across natural Jute, Areca palm leaf, and Bamboo products.
            </p>
            <div className="text-xs sm:text-sm text-stone-400 space-y-1 pt-2">
              <p><strong className="text-stone-200">Registered Entity:</strong> Greenwave Enterprise Pty Ltd (Australia)</p>
              <p><strong className="text-stone-200">ABN:</strong> 51 824 753 556</p>
              <p><strong className="text-stone-200">Operations:</strong> Global B2B supply with regional coordination in APAC</p>
            </div>
          </div>

          {/* Products */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-display text-white text-sm font-semibold uppercase tracking-wider">
              Products
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>
                <Link href="/catalog?material=jute" className="hover:text-white transition">
                  Jute Bags &amp; Sacks
                </Link>
              </li>
              <li>
                <Link href="/catalog?material=areca" className="hover:text-white transition">
                  Areca Tableware
                </Link>
              </li>
              <li>
                <Link href="/catalog?material=bamboo" className="hover:text-white transition">
                  Bamboo Solutions
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:text-white transition">
                  Full Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* Manufacturing & Supply */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-display text-white text-sm font-semibold uppercase tracking-wider">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>
                <Link href="/#manufacturing" className="hover:text-white transition">
                  Custom Manufacturing
                </Link>
              </li>
              <li>
                <Link href="/#materials" className="hover:text-white transition">
                  Material Options
                </Link>
              </li>
              <li>
                <Link href="/#industries" className="hover:text-white transition">
                  Industries Served
                </Link>
              </li>
              <li>
                <Link href="/#supply" className="hover:text-white transition">
                  Global Distribution
                </Link>
              </li>
            </ul>
          </div>

          {/* Commercial & Portal */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-white text-sm font-semibold uppercase tracking-wider">
              Procurement &amp; Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>
                <Link href="/#quote" className="hover:text-white transition">
                  Request a Business Quote
                </Link>
              </li>
              <li>
                <Link href="/checkout/configure" className="hover:text-white transition">
                  Configure Custom Order
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition">
                  Apply for Wholesale Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition">
                  Client Portal Sign In
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  Buyer Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm text-stone-400 gap-4">
          <p>© {new Date().getFullYear()} Greenwave Enterprise Pty Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/#about" className="hover:text-white transition">About Greenwave</Link>
            <Link href="/#quality" className="hover:text-white transition">Quality &amp; Documentation</Link>
            <Link href="/#quote" className="hover:text-white transition">Wholesale Enquiries</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
