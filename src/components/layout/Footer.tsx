"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Leaf, Award, CheckCircle2, Shield, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0E1A1A] text-stone-300 font-sans border-t border-[#114C4A]/30">
      {/* Verified Sustainability Certifications Bar */}
      <div className="bg-[#0A1414] py-6 border-b border-[#114C4A]/20">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex items-center justify-center gap-2 text-xs text-stone-300 font-medium">
              <Award className="w-5 h-5 text-[#57B2B7] shrink-0" />
              <span>AS 5810 Australian Home Compostable Certified</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-stone-300 font-medium">
              <CheckCircle2 className="w-5 h-5 text-[#86EFAC] shrink-0" />
              <span>FSC Certified Sustainable Forestry</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-stone-300 font-medium">
              <Shield className="w-5 h-5 text-[#57B2B7] shrink-0" />
              <span>100% Zero-Plastic & PFAS-Free Compliant</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-stone-300 font-medium">
              <Globe className="w-5 h-5 text-[#86EFAC] shrink-0" />
              <span>Carbon Neutral Freight to Australian Ports</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <BrandLogo variant="horizontal" theme="dark" size="md" href="/" subtitle="Enterprise B2B Wholesale" />
            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              Empowering Australian distributors, supermarkets, catering groups, and enterprises with direct factory-grade procurement of renewable Jute, Areca palm leaf, and Bamboo products.
            </p>
            <div className="text-xs text-stone-400 space-y-1 pt-2">
              <p><strong>Australian Headquarters:</strong> Sydney Logistics Center, NSW</p>
              <p><strong>ABN:</strong> 51 824 753 556</p>
              <p><strong>Distribution Hubs:</strong> Sydney (Port Botany), Melbourne (Port of Melbourne), Brisbane</p>
            </div>
          </div>

          {/* Wholesale Materials */}
          <div className="space-y-3">
            <h4 className="font-display text-white text-sm font-semibold uppercase tracking-wider">
              Sustainable Materials
            </h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/catalog?material=jute" className="hover:text-white transition">
                  Golden Jute Tote & Carriers
                </Link>
              </li>
              <li>
                <Link href="/catalog?material=areca" className="hover:text-white transition">
                  Areca Palm Leaf Dinnerware
                </Link>
              </li>
              <li>
                <Link href="/catalog?material=bamboo" className="hover:text-white transition">
                  MOSO Bamboo Packaging & Cutlery
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:text-white transition">
                  Full Commercial Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* B2B Services */}
          <div className="space-y-3">
            <h4 className="font-display text-white text-sm font-semibold uppercase tracking-wider">
              Enterprise Services
            </h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/checkout/configure" className="hover:text-white transition">
                  Custom Logo Printing Engine
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  Buyer Procurement Hub
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-white transition">
                  Staff Security Gateway
                </Link>
              </li>
              <li>
                <Link href="/#quote" className="hover:text-white transition">
                  Volume Tiered Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Compliance */}
          <div className="space-y-3">
            <h4 className="font-display text-white text-sm font-semibold uppercase tracking-wider">
              Legal & Compliance
            </h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <span className="hover:text-white transition cursor-pointer">
                  Australian B2B Supply Terms
                </span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-pointer">
                  Row-Level Privacy Protection
                </span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-pointer">
                  Export & Quarantine Compliance
                </span>
              </li>
              <li>
                <span className="hover:text-white transition cursor-pointer">
                  Chain-of-Custody Audits
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-stone-800 flex flex-col md:flex-row items-center justify-between text-xs text-stone-400 gap-4">
          <p>© 2026 Greenwave Enterprise Pty Ltd. All rights reserved. Registered in Australia.</p>
          <div className="flex items-center gap-6">
            <span>Security: Strict PostgreSQL RLS</span>
            <span>Serverless: Supabase BaaS</span>
            <span>Infrastructure: Hostinger Node.js Web App</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
