"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Profile, UserRole, BuyerApprovalStatus } from "@/types/database";
import { containsSqlInjection } from "@/lib/security/sanitizer";
import { securityLogger } from "@/lib/security/auditLogger";
import { globalBloomFilter, BloomSearchResult } from "@/lib/security/bloomFilter";

export interface StoredUser {
  id: string;
  email: string;
  role: UserRole;
  profile: Profile;
}

interface RegisterBuyerData {
  username?: string;
  company_name: string;
  abn: string;
  contact_name: string;
  email: string;
  phone: string;
  password: string;
  street_address?: string;
  city?: string;
  state?: string;
  postcode?: string;
}

interface AuthContextType {
  profile: Profile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isBuyer: boolean;
  isApprovedBuyer: boolean;
  isPendingBuyer: boolean;
  loginBuyer: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginAdmin: (
    email: string,
    password: string,
    securityPin?: string
  ) => Promise<{ success: boolean; error?: string }>;
  registerBuyer: (data: RegisterBuyerData) => Promise<{ success: boolean; error?: string }>;
  checkUsernameWithBloom: (username: string) => BloomSearchResult;
  updateUserApprovalStatus: (userId: string, newStatus: BuyerApprovalStatus) => Promise<void>;
  getAllRegisteredBuyers: () => StoredUser[];
  refreshRegisteredBuyers: () => Promise<StoredUser[]>;
  isInitialized: boolean;
  logout: (redirectTo?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cachedBuyers, setCachedBuyers] = useState<StoredUser[]>([]);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  // Hydrate authenticated session exclusively from server-verified HttpOnly cookie
  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        // Remove any legacy insecure client-side user storage if present
        if (typeof window !== "undefined") {
          localStorage.removeItem("greenwave_users_db");
          localStorage.removeItem("greenwave_active_user");
        }

        const res = await fetch("/api/auth/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          if (active && data.authenticated && data.profile) {
            setProfile(data.profile as Profile);
          }
        }
      } catch (e) {
        console.error("Session hydration error:", e);
      } finally {
        if (active) {
          setIsInitialized(true);
        }
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  const refreshRegisteredBuyers = useCallback(async (): Promise<StoredUser[]> => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) return [];
      const data = await res.json();
      if (data.success && Array.isArray(data.buyers)) {
        setCachedBuyers(data.buyers as StoredUser[]);
        return data.buyers as StoredUser[];
      }
      return [];
    } catch {
      return [];
    }
  }, []);

  const getAllRegisteredBuyers = useCallback((): StoredUser[] => {
    return cachedBuyers;
  }, [cachedBuyers]);

  const updateUserApprovalStatus = useCallback(
    async (userId: string, newStatus: BuyerApprovalStatus): Promise<void> => {
      try {
        const res = await fetch("/api/admin/users", {
          method: "PATCH",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, status: newStatus }),
        });

        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.buyer) {
          setCachedBuyers((prev) =>
            prev.map((b) => (b.id === userId ? (data.buyer as StoredUser) : b))
          );
        }
      } catch (e) {
        console.error("Error updating approval status:", e);
      }
    },
    []
  );

  const loginBuyer = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (containsSqlInjection(cleanEmail) || containsSqlInjection(cleanPassword)) {
      securityLogger.log({
        type: "SQL_INJECTION_BLOCKED",
        severity: "critical",
        ip: "client-auth-layer",
        path: "/login",
        method: "POST",
        description: `Blocked SQL injection in buyer login credentials: ${cleanEmail.slice(0, 30)}`,
      });
      return {
        success: false,
        error:
          "Security Exception: Malicious SQL syntax or illegal characters detected in authentication credentials.",
      };
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || "Invalid corporate email or password.",
        };
      }
      setProfile(data.profile as Profile);
      return { success: true };
    } catch {
      return {
        success: false,
        error: "Unable to reach authentication server. Please retry.",
      };
    }
  };

  const loginAdmin = async (
    email: string,
    password: string,
    securityPin?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanPin = securityPin?.trim() || "";

    if (
      containsSqlInjection(cleanEmail) ||
      containsSqlInjection(cleanPassword) ||
      (cleanPin && containsSqlInjection(cleanPin))
    ) {
      securityLogger.log({
        type: "SQL_INJECTION_BLOCKED",
        severity: "critical",
        ip: "client-auth-layer",
        path: "/admin/login",
        method: "POST",
        description: `Blocked SQL injection in admin login credentials: ${cleanEmail.slice(0, 30)}`,
      });
      return {
        success: false,
        error: "Security Alert: Malicious SQL syntax or illegal characters detected in staff credentials.",
      };
    }

    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          password: cleanPassword,
          securityPin: cleanPin,
        }),
      });
      if (res.status === 404) {
        return {
          success: false,
          error: "Administrative session gate expired. Re-open with a valid access key.",
        };
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || "Administrative authentication failed.",
        };
      }
      setProfile(data.profile as Profile);
      return { success: true };
    } catch {
      return {
        success: false,
        error: "Unable to reach administrative authentication gateway.",
      };
    }
  };

  const registerBuyer = async (
    data: RegisterBuyerData
  ): Promise<{ success: boolean; error?: string }> => {
    if (
      containsSqlInjection(data.company_name) ||
      containsSqlInjection(data.contact_name) ||
      containsSqlInjection(data.email) ||
      containsSqlInjection(data.password) ||
      containsSqlInjection(data.phone)
    ) {
      securityLogger.log({
        type: "SQL_INJECTION_BLOCKED",
        severity: "critical",
        ip: "client-auth-layer",
        path: "/register",
        method: "POST",
        description: "Blocked SQL injection attempt during buyer registration.",
      });
      return {
        success: false,
        error: "Security Alert: Malicious SQL syntax or illegal characters detected in registration fields.",
      };
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        return {
          success: false,
          error: result.error || "Registration failed.",
        };
      }

      if (result.profile?.username) {
        globalBloomFilter.add(result.profile.username);
      }
      setProfile(result.profile as Profile);
      return { success: true };
    } catch {
      return {
        success: false,
        error: "Unable to complete registration. Please retry.",
      };
    }
  };

  const logout = async (redirectTo: string = "/") => {
    setProfile(null);
    setCachedBuyers([]);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch (e) {
      console.error("Logout error:", e);
    }

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("greenwave_active_user");
        localStorage.removeItem("greenwave_users_db");
        sessionStorage.clear();
      } catch (e) {
        console.error("Storage clear error on logout:", e);
      }
      window.location.href = redirectTo;
    }
  };

  const checkUsernameWithBloom = (username: string): BloomSearchResult => {
    const exactLookup = (cleanUser: string): boolean => {
      const reserved = ["admin", "root", "support", "greenwave_admin", "sydney_eco", "melbourne_cater"];
      return reserved.includes(cleanUser);
    };

    return globalBloomFilter.checkAvailability(username, exactLookup);
  };

  const role = profile?.role || null;
  const isAuthenticated = !!profile;
  const isAdmin = profile?.role === "admin";
  const isBuyer = profile?.role === "buyer";
  const isApprovedBuyer =
    isBuyer && (profile?.approval_status === "approved" || !profile?.approval_status);
  const isPendingBuyer = isBuyer && profile?.approval_status === "pending";

  return (
    <AuthContext.Provider
      value={{
        profile,
        role,
        isAuthenticated,
        isAdmin,
        isBuyer,
        isApprovedBuyer,
        isPendingBuyer,
        isInitialized,
        loginBuyer,
        loginAdmin,
        registerBuyer,
        checkUsernameWithBloom,
        updateUserApprovalStatus,
        getAllRegisteredBuyers,
        refreshRegisteredBuyers,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
