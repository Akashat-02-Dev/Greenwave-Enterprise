"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  ShoppingBag,
  User,
  ShieldCheck,
  Menu,
  X,
  ChevronRight,
  ArrowRight,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useQuote } from "@/lib/store/QuoteContext";

export function Header() {
  const pathname = usePathname();
  const { profile, isAuthenticated, isAdmin, logout } = useAuth();
  const { activeItem } = useQuote();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  const navLinks = [
    { label: "Products", href: "/catalog" },
    { label: "Manufacturing", href: "/#manufacturing" },
    { label: "Materials", href: "/#materials" },
    { label: "Industries", href: "/#industries" },
    { label: "About Us", href: "/#about" },
  ];

  // Close mobile drawer on Escape key and restore focus to toggle button
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-stone-200/80 transition-all duration-300">
      {/* Main Enterprise Navigation */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 h-20 flex items-center justify-between gap-6">
        {/* Brand Logo Anchored Left */}
        <BrandLogo variant="horizontal" size="md" href="/" subtitle="Global B2B Supply" />

        {/* Center Navigation Links (Desktop) */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-[#114C4A] ${
                  isActive ? "text-[#114C4A] font-semibold" : "text-stone-700"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Secondary Account Link + Primary RFQ CTA */}
        <div className="flex items-center gap-3">
          {/* Active Custom Quote Badge */}
          {activeItem && (
            <Link
              href="/checkout/configure"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-50 border border-[#2C797F]/30 text-[#114C4A] text-xs font-semibold hover:bg-teal-100/80 transition"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#2C797F]" />
              <span>Quote: {activeItem.quantity.toLocaleString()}</span>
            </Link>
          )}

          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2.5">
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E1A1A] text-[#86EFAC] text-xs font-semibold hover:bg-[#152423] transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Command Center</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-300 text-stone-800 text-xs font-semibold hover:border-[#114C4A] hover:text-[#114C4A] transition"
                  title={profile?.company_name || "Buyer Portal"}
                >
                  <User className="w-3.5 h-3.5 text-[#2C797F]" />
                  <span>Buyer Hub</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => logout("/")}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-red-700 px-2.5 py-2 rounded-lg hover:bg-red-50 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-full text-stone-700 hover:text-[#114C4A] hover:bg-stone-100 text-sm font-medium transition"
              >
                Sign In
              </Link>
              <Link
                href="/#quote"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#114C4A] text-white text-sm font-semibold hover:bg-[#0C3E3B] transition shadow-sm"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl text-stone-700 hover:bg-stone-100"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile Navigation"
          className="lg:hidden bg-white border-b border-stone-200 px-5 pt-3 pb-6 space-y-4 shadow-lg"
        >
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-base font-medium text-stone-800 hover:bg-stone-100"
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-stone-400" />
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-stone-200 space-y-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#114C4A] text-white font-semibold text-sm shadow-sm"
                >
                  {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  <span>{isAdmin ? "Operations Command Center" : "Buyer Hub"}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout("/");
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full border border-red-200 text-sm font-medium text-red-700 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="space-y-2.5">
                <Link
                  href="/#quote"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#114C4A] text-white font-semibold text-sm shadow-sm"
                >
                  <span>Request a Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full border border-stone-300 text-stone-700 font-medium text-sm"
                >
                  <span>Client Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
