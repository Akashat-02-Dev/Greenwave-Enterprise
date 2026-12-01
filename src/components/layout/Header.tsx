"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { 
  Leaf, 
  ShoppingBag, 
  User, 
  ShieldCheck, 
  Menu, 
  X, 
  ChevronRight,
  ArrowRight,
  LogOut,
  Building2,
  KeyRound
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useQuote } from "@/lib/store/QuoteContext";

export function Header() {
  const pathname = usePathname();
  const { profile, isAuthenticated, isAdmin, isBuyer, logout } = useAuth();
  const { activeItem } = useQuote();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Product Catalog", href: "/catalog" },
    { label: "Materials & Impact", href: "/#materials" },
    { label: "B2B Custom Prints", href: "/#custom-manufacturing" },
    { label: "Sustainability Story", href: "/#our-story" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-nav border-b border-[#114C4A]/10 transition-all duration-300">
      {/* Top B2B Dispatch & Staff Access Bar */}
      <div className="bg-gradient-to-r from-[#114C4A] via-[#16625E] to-[#2C797F] text-white text-xs py-1.5 px-4 font-sans flex justify-between items-center tracking-wide">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#86EFAC] animate-pulse" />
          <span>Australian B2B Sustainable Wholesale • Direct Port Dispatch to Sydney, Melbourne & Brisbane</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-white/80">ABN: 51 824 753 556</span>
          
          {/* Discreet Staff Portal Link */}
          <Link
            href="/admin/login"
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 transition text-[11px] font-medium text-emerald-100 hover:text-white"
          >
            <KeyRound className="w-3 h-3 text-[#86EFAC]" />
            <span>Staff Portal</span>
          </Link>
        </div>
      </div>

      {/* Main Persistent Navigation */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo Anchored Left */}
        <BrandLogo variant="horizontal" size="md" href="/" subtitle="Enterprise Australia" />

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-[#2C797F] ${
                pathname === link.href ? "text-[#114C4A] font-bold" : "text-[#152423]/80"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Action Icons & Direct Portals */}
        <div className="flex items-center gap-3">
          {/* Active Custom Quote Badge */}
          {activeItem && (
            <Link
              href="/checkout/configure"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50/80 border border-[#2C797F]/30 text-[#114C4A] text-xs font-semibold hover:bg-teal-100/80 transition shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-[#2C797F]" />
              <span className="hidden sm:inline">Active Quote:</span>
              <span className="bg-[#114C4A] text-white px-2 py-0.5 rounded-full text-[11px]">
                {activeItem.quantity.toLocaleString()} units
              </span>
            </Link>
          )}

          {/* Role Protected Destination Link */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {isAdmin ? (
                <div className="flex items-center gap-2">
                  <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0E1A1A] text-[#86EFAC] text-xs font-semibold border border-[#114C4A]/40">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>HQ Admin</span>
                  </span>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#114C4A] text-white text-xs font-medium hover:bg-[#0C3E3B] transition shadow-sm"
                  >
                    <span>Command Center</span>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#114C4A] text-xs font-semibold border border-emerald-200">
                    <Building2 className="w-3.5 h-3.5 text-[#2C797F]" />
                    <span className="max-w-[130px] truncate">{profile?.company_name || "Enterprise"}</span>
                  </span>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#114C4A] text-white text-xs font-medium hover:bg-[#0C3E3B] transition shadow-sm"
                  >
                    <User className="w-3.5 h-3.5 text-[#86EFAC]" />
                    <span>Buyer Hub</span>
                  </Link>
                </div>
              )}

              <button
                onClick={() => logout("/")}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-red-700 px-2.5 py-1.5 rounded-lg hover:bg-red-50 border border-transparent hover:border-red-200 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-medium">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 rounded-full text-stone-700 hover:text-[#114C4A] hover:bg-stone-100 text-xs font-semibold transition"
              >
                Client Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#114C4A] to-[#1B5E55] text-white text-xs font-semibold hover:from-[#0C3E3B] hover:to-[#164E48] transition shadow-md shadow-[#114C4A]/20"
              >
                <span>Apply for Wholesale</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-stone-700 hover:bg-stone-100 focus:outline-none"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-stone-200 px-4 pt-3 pb-6 space-y-3">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-stone-100"
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-stone-400" />
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-stone-200 space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#114C4A] text-white font-medium text-sm shadow-md"
                >
                  {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  <span>{isAdmin ? "Go to Operations Hub" : "Go to Buyer Dashboard"}</span>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout("/");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#114C4A] text-white font-medium text-sm shadow-md"
                >
                  <span>Apply for Wholesale Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full border border-stone-300 text-stone-700 font-medium text-sm"
                >
                  <span>Client Sign In</span>
                </Link>
                <Link
                  href="/admin/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 text-xs text-stone-500 py-2 hover:text-stone-800"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Greenwave Staff Gateway</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
