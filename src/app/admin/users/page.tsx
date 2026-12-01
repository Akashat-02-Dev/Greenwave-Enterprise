"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth, StoredUser } from "@/lib/auth/AuthContext";
import { BuyerApprovalStatus, Profile } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ApprovalStatusBadge } from "@/components/ui/Badge";
import { 
  ArrowLeft, 
  Users, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Search, 
  Building2, 
  Mail, 
  Phone, 
  FileText,
  UserCheck,
  UserX,
  Sparkles,
  Database,
  Cpu,
  Layers,
  Check
} from "lucide-react";
import { globalBloomFilter, BloomSearchResult } from "@/lib/security/bloomFilter";

export default function AdminUsersPage() {
  const { profile, isAuthenticated, isInitialized, refreshRegisteredBuyers, updateUserApprovalStatus } = useAuth();
  const [buyers, setBuyers] = useState<StoredUser[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [showBloomInspector, setShowBloomInspector] = useState<boolean>(false);
  const [testHandle, setTestHandle] = useState<string>("");
  const [testResult, setTestResult] = useState<BloomSearchResult | null>(null);

  useEffect(() => {
    if (isInitialized && (!isAuthenticated || profile?.role !== "admin")) {
      window.location.href = "/";
    }
  }, [isInitialized, isAuthenticated, profile]);

  const loadBuyers = async () => {
    const list = await refreshRegisteredBuyers();
    setBuyers(list);
  };

  useEffect(() => {
    if (isInitialized && isAuthenticated && profile?.role === "admin") {
      loadBuyers();
    }
  }, [isInitialized, isAuthenticated, profile]);

  const handleStatusChange = async (userId: string, companyName: string, newStatus: BuyerApprovalStatus) => {
    await updateUserApprovalStatus(userId, newStatus);
    await loadBuyers();

    const statusLabel =
      newStatus === "approved"
        ? "Approved (Purchasing Enabled)"
        : newStatus === "suspended"
        ? "Suspended"
        : "Set to Pending Review";

    setActionSuccessMsg(`Success: ${companyName} has been ${statusLabel}.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const filteredBuyers = buyers.filter((user) => {
    const status = user.profile.approval_status || "approved";
    if (statusFilter !== "all" && status !== statusFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchComp = user.profile.company_name.toLowerCase().includes(q);
      const matchAbn = user.profile.abn?.toLowerCase().includes(q);
      const matchEmail = user.email.toLowerCase().includes(q);
      const matchContact = user.profile.contact_name?.toLowerCase().includes(q);
      const matchUsername = (user.profile.username || "").toLowerCase().includes(q);
      if (!matchComp && !matchAbn && !matchEmail && !matchContact && !matchUsername) return false;
    }
    return true;
  });

  const pendingCount = buyers.filter((u) => u.profile.approval_status === "pending").length;
  const approvedCount = buyers.filter((u) => u.profile.approval_status === "approved" || !u.profile.approval_status).length;
  const suspendedCount = buyers.filter((u) => u.profile.approval_status === "suspended").length;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#114C4A] transition mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Command Center</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1F2937]">
            Buyer Access & ABN Verification Hub
          </h1>
          <p className="text-xs text-stone-500">
            Review registered Australian enterprise buyers, verify ABN credentials, and approve or suspend wholesale order placement privileges.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant={showBloomInspector ? "primary" : "outline"}
            onClick={() => setShowBloomInspector(!showBloomInspector)}
            className="text-xs"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1 text-[#86EFAC]" />
            <span>Bloom Search Telemetry</span>
          </Button>

          <Link href="/admin/database">
            <Button size="sm" variant="outline" className="text-xs">
              <Database className="w-3.5 h-3.5 text-[#114C4A]" />
              <span>Database Inspector</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Bloom Filter Telemetry & Interactive Tester Panel */}
      {showBloomInspector && (
        <Card className="p-6 rounded-3xl border border-stone-200 bg-white/95 shadow-md space-y-5 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#114C4A] text-white flex items-center justify-center">
                <Cpu className="w-4 h-4 text-[#86EFAC]" />
              </div>
              <div>
                <strong className="block font-display text-sm font-bold text-stone-900">
                  Bloom Search Algorithm & Probability Telemetry
                </strong>
                <span className="text-[11px] text-stone-500">
                  Constant-time O(k) probabilistic set-membership filter for instant buyer username uniqueness
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#114C4A] text-xs font-bold font-mono">
              <Check className="w-3 h-3 text-[#114C4A]" />
              <span>False Negatives: 0.0% (Zero Risk)</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Bit Array Size (m)</span>
              <strong className="text-stone-900 font-bold text-sm">4,096 Bits</strong>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Hash Functions (k)</span>
              <strong className="text-[#114C4A] font-bold text-sm">5 Independent</strong>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Indexed Handles (n)</span>
              <strong className="text-stone-900 font-bold text-sm">{globalBloomFilter.getTelemetry().itemsIndexed} Handles</strong>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Theoretical FPR</span>
              <strong className="text-emerald-700 font-bold text-sm">&lt; 0.001%</strong>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-stone-400 block text-[10px] uppercase font-bold">Search Complexity</span>
              <strong className="text-[#2C797F] font-bold text-sm">O(k) ~0.2ms</strong>
            </div>
          </div>

          {/* Interactive Tester for Admin */}
          <div className="p-4 rounded-2xl bg-[#F4F8F7] border border-[#114C4A]/15 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2C797F]" />
                <span>Live Admin Bloom Filter Query Simulator</span>
              </span>
              <span className="text-[11px] text-stone-500">Test any username to see real-time filter response</span>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-2.5 text-stone-400 font-mono text-xs font-bold">@</span>
                <input
                  type="text"
                  placeholder="Test a handle (e.g. sydney_eco, melbourne_cater, new_buyer)..."
                  value={testHandle}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTestHandle(val);
                    if (val.trim()) {
                      const res = globalBloomFilter.checkAvailability(val, (u) =>
                        buyers.some((b) => (b.profile.username || "").toLowerCase() === u)
                      );
                      setTestResult(res);
                    } else {
                      setTestResult(null);
                    }
                  }}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-300 text-xs font-mono bg-white focus:outline-none focus:border-[#114C4A]"
                />
              </div>
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-xl border text-xs font-mono flex items-center justify-between ${
                  testResult.available
                    ? "bg-emerald-50 text-emerald-950 border-emerald-300"
                    : "bg-rose-50 text-rose-950 border-rose-300"
                }`}
              >
                <div>
                  <strong className="block font-bold">
                    {testResult.available ? "✓ AVAILABLE (Definitive Negative)" : "✗ RESERVED (Bloom Positive Verified)"}
                  </strong>
                  <span className="text-[11px] text-stone-600">{testResult.message}</span>
                </div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/80 border">
                  Method: {testResult.method}
                </span>
              </div>
            )}
          </div>
        </Card>
      )}

      {actionSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#114C4A]" />
            <span className="font-semibold">{actionSuccessMsg}</span>
          </div>
          <button
            onClick={() => setActionSuccessMsg(null)}
            className="text-stone-400 hover:text-stone-700 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Total B2B Buyers</span>
            <Users className="w-5 h-5 text-stone-700" />
          </div>
          <strong className="block font-display text-3xl font-black text-stone-900 mt-2">
            {buyers.length}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Registered Australian entities</span>
        </Card>

        <Card className="p-6 rounded-2xl border-2 border-amber-300 bg-amber-50/50">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-amber-900">Pending Review</span>
            <Clock className="w-5 h-5 text-amber-700" />
          </div>
          <strong className="block font-display text-3xl font-black text-amber-900 mt-2">
            {pendingCount}
          </strong>
          <span className="text-xs text-amber-800 mt-1 block">Requires admin authorization</span>
        </Card>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Approved Buyers</span>
            <CheckCircle2 className="w-5 h-5 text-[#114C4A]" />
          </div>
          <strong className="block font-display text-3xl font-black text-[#114C4A] mt-2">
            {approvedCount}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Authorized to place purchase orders</span>
        </Card>

        <Card className="p-6 rounded-2xl border border-stone-200">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold text-stone-400">Suspended</span>
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          </div>
          <strong className="block font-display text-3xl font-black text-rose-900 mt-2">
            {suspendedCount}
          </strong>
          <span className="text-xs text-stone-500 mt-1 block">Purchasing restricted</span>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-stone-200 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between text-xs">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Buyers" },
            { id: "pending", label: `Pending Approval (${pendingCount})` },
            { id: "approved", label: `Approved (${approvedCount})` },
            { id: "suspended", label: "Suspended" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full capitalize font-semibold transition ${
                statusFilter === tab.id
                  ? "bg-[#114C4A] text-white shadow-sm"
                  : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[280px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Company, ABN, Email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-full border border-stone-300 focus:outline-none focus:border-[#114C4A] text-xs bg-white"
          />
        </div>
      </div>

      {/* Buyers Access Table */}
      <div className="glass-card rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-700">
            <thead className="bg-stone-100/80 text-stone-500 uppercase font-bold text-[10px] tracking-wider border-b border-stone-200">
              <tr>
                <th className="py-3.5 px-4">Company Entity & ABN</th>
                <th className="py-3.5 px-4">Procurement Officer</th>
                <th className="py-3.5 px-4">Corporate Email</th>
                <th className="py-3.5 px-4">Registration Date</th>
                <th className="py-3.5 px-4">Current Access Status</th>
                <th className="py-3.5 px-4 text-right">Access Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredBuyers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-stone-500">
                    No enterprise buyers match your selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredBuyers.map((user) => {
                  const status = user.profile.approval_status || "approved";
                  const isApproved = status === "approved";
                  const isPending = status === "pending";
                  const isSuspended = status === "suspended";

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-emerald-50/20 transition ${
                        isPending ? "bg-amber-50/30" : ""
                      }`}
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <strong className="block font-bold text-stone-900 text-sm">
                            {user.profile.company_name}
                          </strong>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F4F8F7] text-[#114C4A] border border-[#114C4A]/20 font-mono text-[11px] font-bold">
                            @{user.profile.username || user.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_")}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[#114C4A] font-semibold">
                          ABN: {user.profile.abn || "Unverified"}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="font-semibold text-stone-900 block">
                          {user.profile.contact_name || "Procurement Officer"}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-mono text-stone-600">
                        {user.email}
                      </td>

                      <td className="py-4 px-4 text-stone-500">
                        {new Date(user.profile.created_at).toLocaleDateString("en-AU", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="py-4 px-4">
                        <ApprovalStatusBadge status={status} />
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isApproved && (
                            <button
                              onClick={() => handleStatusChange(user.id, user.profile.company_name, "approved")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#114C4A] text-white hover:bg-[#0C3E3B] text-xs font-semibold shadow-sm transition"
                              title="Approve Wholesale Order Placement"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Approve Buyer</span>
                            </button>
                          )}

                          {!isSuspended ? (
                            <button
                              onClick={() => handleStatusChange(user.id, user.profile.company_name, "suspended")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-medium transition"
                              title="Suspend Purchasing Privileges"
                            >
                              <UserX className="w-3.5 h-3.5 text-rose-600" />
                              <span>Suspend</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange(user.id, user.profile.company_name, "approved")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold transition"
                            >
                              <span>Reactivate</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
