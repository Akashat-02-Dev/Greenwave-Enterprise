"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth, DEFAULT_ACCOUNTS } from "@/lib/auth/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { 
  Leaf, 
  ShieldCheck, 
  Lock, 
  Mail, 
  ArrowRight, 
  ArrowLeft,
  AlertCircle,
  Sparkles,
  KeyRound,
  ShieldAlert
} from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams?.get("redirect") || "/dashboard";

  const { loginBuyer } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showDemoHelp, setShowDemoHelp] = useState<boolean>(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const result = await loginBuyer(email, password);

    if (!result.success) {
      setErrorMsg(result.error || "Authentication failed. Please verify your credentials.");
      setIsLoading(false);
      return;
    }

    setTimeout(() => {
      setIsLoading(false);
      router.push(redirectPath);
    }, 400);
  };

  const handleFillDemoBuyer = () => {
    setEmail(DEFAULT_ACCOUNTS.buyer.email);
    setPassword(DEFAULT_ACCOUNTS.buyer.password);
    setErrorMsg(null);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#114C4A] transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </Link>

      <div className="text-center space-y-3">
        <BrandLogo variant="stacked" size="lg" href="/" subtitle="Enterprise Australia" className="mx-auto" />
        <h1 className="font-display text-2xl font-extrabold text-[#114C4A]">
          B2B Wholesale Client Portal
        </h1>
        <p className="text-xs text-stone-500 max-w-xs mx-auto">
          Sign in to access your enterprise dashboard, view custom volume quotes, and track live freight shipments.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="block font-bold">Authentication Failed</strong>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Main Buyer Sign In Form */}
      <Card className="p-8 rounded-3xl border border-stone-200 space-y-5 bg-white/95 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Corporate Work Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="procurement@company.com.au"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] focus:ring-2 focus:ring-[#2C797F]/20"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-stone-700 font-semibold">Password</label>
              <span className="text-[10px] text-stone-400 cursor-pointer hover:underline">
                Forgot password?
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#114C4A] focus:ring-2 focus:ring-[#2C797F]/20"
              />
            </div>
          </div>

          <Button
            type="submit"
            isLoading={isLoading}
            size="lg"
            className="w-full text-xs font-semibold shadow-lg mt-2"
          >
            <span>Sign In to Wholesale Hub</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </form>

        <div className="pt-4 border-t border-stone-100 text-center text-xs space-y-2">
          <p className="text-stone-600">
            Need an Australian B2B account?{" "}
            <Link href="/register" className="text-[#114C4A] font-bold hover:underline">
              Apply for Wholesale Access
            </Link>
          </p>
        </div>
      </Card>

      {/* Evaluation & Quick Demo Credentials Helper */}
      <div className="p-4 rounded-2xl bg-teal-50/70 border border-[#2C797F]/30 space-y-2 text-xs">
        <div className="flex items-center justify-between text-[#114C4A] font-bold">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#2C797F]" />
            <span>Buyer Evaluation Account</span>
          </div>
          <button
            onClick={handleFillDemoBuyer}
            className="text-[11px] bg-[#114C4A] text-white px-2.5 py-1 rounded-full hover:bg-[#0C3E3B] transition"
          >
            Fill Credentials
          </button>
        </div>
        <div className="text-[11px] text-emerald-900 font-mono space-y-0.5">
          <p>Email: <strong>{DEFAULT_ACCOUNTS.buyer.email}</strong></p>
          <p>Password: <strong>{DEFAULT_ACCOUNTS.buyer.password}</strong></p>
        </div>
      </div>

      {/* Discreet Link to Operations Staff Admin Portal */}
      <div className="text-center pt-2">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-800 transition"
        >
          <KeyRound className="w-3 h-3 text-stone-400" />
          <span>Greenwave Operations Staff? Access Admin Security Gateway →</span>
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-stone-500">Loading sign in...</div>}>
      <LoginContent />
    </Suspense>
  );
}
