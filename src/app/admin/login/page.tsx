"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth, DEFAULT_ACCOUNTS } from "@/lib/auth/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  KeyRound, 
  AlertTriangle, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  Server,
  FileKey
} from "lucide-react";

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams?.get("redirect") || "/admin";
  const isUnauthorized = searchParams?.get("error") === "unauthorized";

  const { loginAdmin } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [securityPin, setSecurityPin] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(
    isUnauthorized ? "Restricted administrative zone. Please sign in with verified staff credentials." : null
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const result = await loginAdmin(email, password, securityPin);

    if (!result.success) {
      setErrorMsg(result.error || "Administrative authentication failed.");
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      setIsLoading(false);
      router.push(redirectPath);
    }, 400);
  };

  const handleFillDemoAdmin = () => {
    setEmail(DEFAULT_ACCOUNTS.admin.email);
    setPassword(DEFAULT_ACCOUNTS.admin.password);
    setSecurityPin(DEFAULT_ACCOUNTS.admin.securityPin || "");
    setErrorMsg(null);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#114C4A] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Public Storefront</span>
        </Link>

        {/* Security Badge Header */}
        <div className="text-center space-y-3">
          <BrandLogo variant="stacked" size="lg" href="/" subtitle="Enterprise Australia" className="mx-auto" />
          <div className="inline-block px-3 py-1 rounded-full bg-[#0E1A1A] text-[#57B2B7] text-[10px] uppercase font-bold tracking-widest border border-[#114C4A]/40">
            Restricted Staff Access • HQ Operations
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#114C4A]">
            Operations Security Gateway
          </h1>
          <p className="text-xs text-stone-500 max-w-xs mx-auto">
            Authorized Greenwave Enterprise directors, warehouse logistics dispatchers, and catalog administrators only.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-bold">Access Alert</strong>
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        {/* Admin Login Terminal Card */}
        <div className="glass-dark rounded-3xl p-8 border border-white/10 shadow-2xl space-y-5 bg-[#1F2937] text-white">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-stone-300 font-semibold mb-1">
                Authorized Staff Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@greenwaveenterprise.com.au"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-[#86EFAC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-stone-300 font-semibold mb-1">
                Administrator Security Passphrase
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white placeholder-stone-500 focus:outline-none focus:border-[#86EFAC]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-stone-300 font-semibold">
                  Two-Factor Verification PIN (Optional)
                </label>
                <span className="text-[10px] text-[#86EFAC]">Hardware Token</span>
              </div>
              <div className="relative">
                <FileKey className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={securityPin}
                  onChange={(e) => setSecurityPin(e.target.value)}
                  placeholder="GW-8821"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-white font-mono placeholder-stone-500 focus:outline-none focus:border-[#86EFAC]"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="accent"
              isLoading={isLoading}
              size="lg"
              className="w-full text-xs font-bold shadow-lg mt-3"
            >
              <span>Authenticate & Access Command Center</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </form>

          {/* Security Protocols Notice */}
          <div className="pt-4 border-t border-white/10 text-[10px] text-stone-400 space-y-1">
            <div className="flex items-center gap-1.5">
              <Server className="w-3 h-3 text-[#86EFAC]" />
              <span>Direct PostgreSQL Row-Level Security bypass authorized for Operations</span>
            </div>
            <div className="flex items-center gap-1.5">
              <KeyRound className="w-3 h-3 text-[#86EFAC]" />
              <span>JWT Custom Claims role validation with automatic session timeout</span>
            </div>
          </div>
        </div>

        {/* Demo / Evaluator Credentials Box */}
        <div className="p-4 rounded-2xl bg-stone-100 border border-stone-200 text-xs space-y-2">
          <div className="flex items-center justify-between text-stone-900 font-bold">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#114C4A]" />
              <span>Staff Evaluation Credentials</span>
            </div>
            <button
              onClick={handleFillDemoAdmin}
              className="text-[11px] bg-[#114C4A] text-white px-2.5 py-1 rounded-full hover:bg-[#0C3E3B] transition"
            >
              Fill Credentials
            </button>
          </div>
          <div className="text-[11px] text-stone-700 font-mono space-y-0.5">
            <p>Staff Email: <strong>{DEFAULT_ACCOUNTS.admin.email}</strong></p>
            <p>Passphrase: <strong>{DEFAULT_ACCOUNTS.admin.password}</strong></p>
            <p>Security PIN: <strong>{DEFAULT_ACCOUNTS.admin.securityPin}</strong></p>
          </div>
        </div>

        {/* Client Portal Link */}
        <div className="text-center">
          <Link
            href="/login"
            className="text-xs text-stone-500 hover:text-stone-800 transition"
          >
            ← B2B Wholesale Client? Go to Buyer Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-stone-500">Loading security gateway...</div>}>
      <AdminLoginContent />
    </Suspense>
  );
}
