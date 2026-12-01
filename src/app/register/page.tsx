"use client";

import React, { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { 
  Building2, 
  FileText, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Sparkles
} from "lucide-react";

function RegisterContent() {
  const router = useRouter();
  const { registerBuyer } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    company_name: "",
    abn: "",
    contact_name: "",
    email: "",
    phone: "",
    street_address: "",
    city: "",
    state: "NSW",
    postcode: "",
    password: "",
    confirm_password: "",
    agreedToTerms: false,
  });

  const [bloomStatus, setBloomStatus] = useState<{
    isChecking: boolean;
    checked: boolean;
    available: boolean;
    durationMs?: number;
    method?: string;
    message?: string;
  }>({ isChecking: false, checked: false, available: true });

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Live debounced Bloom filter uniqueness check
  React.useEffect(() => {
    const clean = formData.username.trim().toLowerCase().replace(/^@/, "");
    if (!clean) {
      setBloomStatus({ isChecking: false, checked: false, available: true });
      return;
    }

    if (clean.length < 3) {
      setBloomStatus({
        isChecking: false,
        checked: true,
        available: false,
        message: "Username must be at least 3 characters long.",
      });
      return;
    }

    setBloomStatus((prev) => ({ ...prev, isChecking: true }));
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(clean)}`);
        const data = await res.json();
        if (data.success) {
          setBloomStatus({
            isChecking: false,
            checked: true,
            available: data.available,
            durationMs: data.durationMs,
            method: data.method,
            message: data.message,
          });
        }
      } catch {
        setBloomStatus({ isChecking: false, checked: false, available: true });
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [formData.username]);

  const cleanAbn = formData.abn.replace(/\s+/g, "");
  const isAbnValid = /^\d{11}$/.test(cleanAbn);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (bloomStatus.checked && !bloomStatus.available) {
      setErrorMsg(bloomStatus.message || "The chosen username is already reserved. Please choose another unique handle.");
      return;
    }

    if (!isAbnValid) {
      setErrorMsg("Australian Business Number (ABN) must contain exactly 11 numeric digits.");
      return;
    }

    if (formData.password.length < 8) {
      setErrorMsg("Password must be at least 8 characters in length.");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setErrorMsg("Passwords do not match. Please re-enter identical passwords.");
      return;
    }

    if (!formData.agreedToTerms) {
      setErrorMsg("You must confirm Australian B2B wholesale supply terms to proceed.");
      return;
    }

    setIsLoading(true);

    const result = await registerBuyer({
      username: formData.username,
      company_name: formData.company_name,
      abn: cleanAbn,
      contact_name: formData.contact_name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      street_address: formData.street_address,
      city: formData.city,
      state: formData.state,
      postcode: formData.postcode,
    });

    if (!result.success) {
      setErrorMsg(result.error || "Registration failed. Please check your information.");
      setIsLoading(false);
      return;
    }

    // Success
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 600);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#114C4A] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Client Sign In</span>
        </Link>
        <BrandLogo variant="horizontal" size="sm" href="/" subtitle="Enterprise Australia" />
      </div>

      {/* Title & Trust Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-[#2C797F]/30 text-[#114C4A] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#2C797F]" />
          <span>Australian B2B Wholesale Customer Application</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-[#114C4A] tracking-tight">
          Apply for Greenwave Wholesale Account
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Open a verified direct factory procurement account for your enterprise. Unlock tiered bulk pricing, custom branding vector proofs, and Net-30 invoicing terms across Australia.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Registration Alert</strong>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Main Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Business Identity & Australian Verification */}
        <Card className="p-6 sm:p-8 rounded-3xl border border-stone-200 space-y-5 bg-white/95">
          <div className="border-b border-stone-100 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#114C4A]" />
              <h2 className="font-display text-base font-bold text-stone-900">
                1. Australian Enterprise Verification
              </h2>
            </div>
            <span className="text-[11px] text-stone-400">ABN Verification Required</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                Company Legal Entity Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.company_name}
                onChange={(e) => handleChange("company_name", e.target.value)}
                placeholder="e.g. Melbourne Eco-Hospitality Pty Ltd"
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-stone-700 font-semibold">
                  Australian Business Number (ABN) <span className="text-rose-500">*</span>
                </label>
                {formData.abn && (
                  <span className={`text-[10px] font-bold ${isAbnValid ? "text-emerald-700" : "text-amber-700"}`}>
                    {isAbnValid ? "✓ Valid 11-digit ABN" : "11 numeric digits"}
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                value={formData.abn}
                onChange={(e) => handleChange("abn", e.target.value)}
                placeholder="e.g. 51 824 753 556"
                maxLength={14}
                className={`w-full p-2.5 rounded-xl border font-mono text-xs focus:outline-none ${
                  formData.abn && !isAbnValid ? "border-amber-400 bg-amber-50/30" : "border-stone-300 focus:border-[#114C4A]"
                }`}
              />
            </div>

            {/* Enterprise Buyer Handle with Live Bloom Search */}
            <div className="sm:col-span-2 pt-2 border-t border-stone-100">
              <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                <label className="text-stone-700 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#2C797F]" />
                  <span>Enterprise Buyer Handle / Unique Username</span>
                  <span className="text-rose-500">*</span>
                </label>

                {bloomStatus.isChecking && (
                  <span className="text-[11px] text-stone-500 flex items-center gap-1 font-mono">
                    <RefreshCw className="w-3 h-3 animate-spin text-[#2C797F]" />
                    <span>Querying Bloom search filter...</span>
                  </span>
                )}

                {!bloomStatus.isChecking && bloomStatus.checked && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold font-mono px-2.5 py-0.5 rounded-full border ${
                      bloomStatus.available
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-rose-50 text-rose-800 border-rose-300"
                    }`}
                  >
                    {bloomStatus.available ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Available &bull; Bloom Verified ({bloomStatus.durationMs || 0.2}ms)</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 text-rose-600" />
                        <span>Handle Reserved</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="relative">
                <span className="absolute left-3 top-2.5 text-stone-400 font-mono font-bold text-xs select-none">
                  @
                </span>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) =>
                    handleChange("username", e.target.value.toLowerCase().replace(/[^a-zA-Z0-9_.-]/g, ""))
                  }
                  placeholder="e.g. melbourne_organics"
                  maxLength={30}
                  className={`w-full pl-8 pr-3 py-2.5 rounded-xl border text-xs font-mono focus:outline-none transition ${
                    bloomStatus.checked
                      ? bloomStatus.available
                        ? "border-emerald-400 bg-emerald-50/20 focus:border-emerald-600"
                        : "border-rose-400 bg-rose-50/20 focus:border-rose-600"
                      : "border-stone-300 focus:border-[#114C4A]"
                  }`}
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mt-1.5 text-[11px]">
                <span className="text-stone-400">
                  Unique enterprise handle for administrative routing, PO authorization, and live dispatch differentiation.
                </span>
                {bloomStatus.checked && bloomStatus.message && (
                  <span
                    className={`font-medium ${
                      bloomStatus.available ? "text-emerald-700" : "text-rose-600 font-bold"
                    }`}
                  >
                    {bloomStatus.message}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Step 2: Primary Procurement Officer */}
        <Card className="p-6 sm:p-8 rounded-3xl border border-stone-200 space-y-5 bg-white/95">
          <div className="border-b border-stone-100 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#114C4A]" />
              <h2 className="font-display text-base font-bold text-stone-900">
                2. Primary Procurement Officer
              </h2>
            </div>
            <span className="text-[11px] text-stone-400">Order & PO Approver</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                Contact Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.contact_name}
                onChange={(e) => handleChange("contact_name", e.target.value)}
                placeholder="Sarah Miller"
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                Corporate Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="s.miller@company.com.au"
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                Direct Contact Phone <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+61 3 9820 4455"
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>
          </div>
        </Card>

        {/* Step 3: Warehouse & Delivery Address */}
        <Card className="p-6 sm:p-8 rounded-3xl border border-stone-200 space-y-5 bg-white/95">
          <div className="border-b border-stone-100 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#114C4A]" />
              <h2 className="font-display text-base font-bold text-stone-900">
                3. Australian Receiving Warehouse Address
              </h2>
            </div>
            <span className="text-[11px] text-stone-400">Pallet & Freight Destination</span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">Street Address</label>
              <input
                type="text"
                value={formData.street_address}
                onChange={(e) => handleChange("street_address", e.target.value)}
                placeholder="e.g. 45 Logistics Boulevard, Dock 3"
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">City / Suburb</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="Melbourne"
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">State</label>
                <select
                  value={formData.state}
                  onChange={(e) => handleChange("state", e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] bg-white font-medium"
                >
                  <option value="NSW">NSW (New South Wales)</option>
                  <option value="VIC">VIC (Victoria)</option>
                  <option value="QLD">QLD (Queensland)</option>
                  <option value="WA">WA (Western Australia)</option>
                  <option value="SA">SA (South Australia)</option>
                  <option value="TAS">TAS (Tasmania)</option>
                  <option value="ACT">ACT (Australian Capital Territory)</option>
                  <option value="NT">NT (Northern Territory)</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Postcode</label>
                <input
                  type="text"
                  value={formData.postcode}
                  onChange={(e) => handleChange("postcode", e.target.value)}
                  placeholder="3000"
                  maxLength={4}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Step 4: Portal Security Credentials */}
        <Card className="p-6 sm:p-8 rounded-3xl border border-stone-200 space-y-5 bg-white/95">
          <div className="border-b border-stone-100 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#114C4A]" />
              <h2 className="font-display text-base font-bold text-stone-900">
                4. Create Secure Portal Passphrase
              </h2>
            </div>
            <span className="text-[11px] text-stone-400">Encrypted in PostgreSQL</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                Password (minimum 8 characters) <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={formData.confirm_password}
                onChange={(e) => handleChange("confirm_password", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A]"
              />
            </div>
          </div>

          {/* Terms Agreement */}
          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={formData.agreedToTerms}
                onChange={(e) => handleChange("agreedToTerms", e.target.checked)}
                className="mt-1 text-[#114C4A] rounded focus:ring-[#114C4A]"
              />
              <span className="text-xs text-stone-600 leading-relaxed">
                I verify that this account represents an active Australian business entity. I agree to the{" "}
                <strong className="text-stone-900">Greenwave Enterprise Australian B2B Supply Terms</strong>, AS 5810 commercial standards, and acknowledge Row-Level Security data isolation.
              </span>
            </label>
          </div>
        </Card>

        {/* Submit Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <p className="text-xs text-stone-500">
            Already registered?{" "}
            <Link href="/login" className="text-[#114C4A] font-bold hover:underline">
              Sign In to Existing Account
            </Link>
          </p>

          <Button
            type="submit"
            isLoading={isLoading}
            size="lg"
            className="w-full sm:w-auto shadow-xl text-sm"
          >
            <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" />
            <span>Complete B2B Registration & Enter Portal</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-stone-500">Loading B2B registration...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
