"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  Lock,
  Mail,
  KeyRound,
  AlertTriangle,
  ArrowRight,
  Server,
  FileKey,
} from "lucide-react";

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams?.get("redirect") || "/admin";
  // Restrict redirect strictly to internal /admin paths
  const redirectPath =
    rawRedirect.startsWith("/admin") &&
    !rawRedirect.startsWith("//") &&
    !rawRedirect.startsWith("/admin/login")
      ? rawRedirect
      : "/admin";

  const { loginAdmin } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [securityPin, setSecurityPin] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
    }, 300);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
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
            Authorized Greenwave Enterprise operations directors and verified staff only.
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
          <form onSubmit={handleSubmit} className="space-y-4 text-xs" autoComplete="off">
            <div>
              <label className="block text-stone-300 font-semibold mb-1">
                Authorized Staff Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@greenwaveenterprise.com.au"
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
                  autoComplete="current-password"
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
                  Two-Factor Verification PIN
                </label>
                <span className="text-[10px] text-[#86EFAC]">Hardware Token</span>
              </div>
              <div className="relative">
                <FileKey className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  autoComplete="one-time-code"
                  value={securityPin}
                  onChange={(e) => setSecurityPin(e.target.value)}
                  placeholder="••••••"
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

          <div className="pt-4 border-t border-white/10 text-[10px] text-stone-400 space-y-1">
            <div className="flex items-center gap-1.5">
              <Server className="w-3 h-3 text-[#86EFAC]" />
              <span>PostgreSQL Row-Level Security enforced for Operations</span>
            </div>
            <div className="flex items-center gap-1.5">
              <KeyRound className="w-3 h-3 text-[#86EFAC]" />
              <span>HMAC-signed HttpOnly session with automatic timeout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginForm() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-stone-500">Loading security gateway...</div>}>
      <AdminLoginContent />
    </Suspense>
  );
}

