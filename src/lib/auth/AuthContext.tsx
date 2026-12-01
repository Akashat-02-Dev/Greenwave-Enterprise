"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Profile, UserRole, BuyerApprovalStatus } from "@/types/database";
import { MOCK_BUYER_PROFILE, MOCK_PENDING_BUYER_PROFILE, MOCK_ADMIN_PROFILE } from "@/lib/mockData";
import { containsSqlInjection, sanitizeHtml } from "@/lib/security/sanitizer";
import { bruteForceProtector } from "@/lib/security/bruteForceProtection";
import { securityLogger } from "@/lib/security/auditLogger";
import { globalBloomFilter, BloomSearchResult } from "@/lib/security/bloomFilter";

export interface StoredUser {
  id: string;
  email: string;
  password: string; // Used for local verification
  role: UserRole;
  profile: Profile;
  securityPin?: string;
}

// Default seeded enterprise accounts
export const DEFAULT_ACCOUNTS = {
  buyer: {
    email: "procurement@sydneyecohospitality.com.au",
    password: "Buyer@EcoSydney2026!",
    profile: MOCK_BUYER_PROFILE,
  },
  pendingBuyer: {
    email: "procurement@melbournecatering.com.au",
    password: "Buyer@Melbourne2026!",
    profile: MOCK_PENDING_BUYER_PROFILE,
  },
  admin: {
    email: "admin@greenwaveenterprise.com.au",
    password: "Admin@Greenwave2026!",
    securityPin: "GW-8821",
    profile: MOCK_ADMIN_PROFILE,
  },
};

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
  loginAdmin: (email: string, password: string, securityPin?: string) => Promise<{ success: boolean; error?: string }>;
  registerBuyer: (data: RegisterBuyerData) => Promise<{ success: boolean; error?: string }>;
  checkUsernameWithBloom: (username: string) => BloomSearchResult;
  updateUserApprovalStatus: (userId: string, newStatus: BuyerApprovalStatus) => void;
  getAllRegisteredBuyers: () => StoredUser[];
  isInitialized: boolean;
  logout: (redirectTo?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const COOKIE_ROLE_KEY = "greenwave_role";
const COOKIE_USER_KEY = "greenwave_user_id";

function setAuthCookies(role: UserRole, userId: string) {
  if (typeof document !== "undefined") {
    document.cookie = `${COOKIE_ROLE_KEY}=${role}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
    document.cookie = `${COOKIE_USER_KEY}=${userId}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  }
}

function clearAuthCookies() {
  if (typeof document !== "undefined") {
    document.cookie = `${COOKIE_ROLE_KEY}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
    document.cookie = `${COOKIE_USER_KEY}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  // Initialize stored users and restore active session
  useEffect(() => {
    try {
      const storedUsersRaw = localStorage.getItem("greenwave_users_db");
      let usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      const hasAdmin = usersDb.some((u) => u.email === DEFAULT_ACCOUNTS.admin.email);
      const hasBuyer = usersDb.some((u) => u.email === DEFAULT_ACCOUNTS.buyer.email);
      const hasPendingBuyer = usersDb.some((u) => u.email === DEFAULT_ACCOUNTS.pendingBuyer.email);

      if (!hasAdmin) {
        usersDb.push({
          id: DEFAULT_ACCOUNTS.admin.profile.id,
          email: DEFAULT_ACCOUNTS.admin.email,
          password: DEFAULT_ACCOUNTS.admin.password,
          role: "admin",
          securityPin: DEFAULT_ACCOUNTS.admin.securityPin,
          profile: DEFAULT_ACCOUNTS.admin.profile,
        });
      }

      if (!hasBuyer) {
        usersDb.push({
          id: DEFAULT_ACCOUNTS.buyer.profile.id,
          email: DEFAULT_ACCOUNTS.buyer.email,
          password: DEFAULT_ACCOUNTS.buyer.password,
          role: "buyer",
          profile: DEFAULT_ACCOUNTS.buyer.profile,
        });
      }

      if (!hasPendingBuyer) {
        usersDb.push({
          id: DEFAULT_ACCOUNTS.pendingBuyer.profile.id,
          email: DEFAULT_ACCOUNTS.pendingBuyer.email,
          password: DEFAULT_ACCOUNTS.pendingBuyer.password,
          role: "buyer",
          profile: DEFAULT_ACCOUNTS.pendingBuyer.profile,
        });
      }

      localStorage.setItem("greenwave_users_db", JSON.stringify(usersDb));

      // Seed global Bloom Filter with all usernames for instant O(k) lookups
      const allHandles = usersDb
        .map((u) => u.profile.username || u.email.split("@")[0])
        .filter(Boolean);
      globalBloomFilter.seed(allHandles);

      // Restore active session
      const activeSessionRaw = localStorage.getItem("greenwave_active_user");
      if (activeSessionRaw) {
        const activeProfile: Profile = JSON.parse(activeSessionRaw);
        setProfile(activeProfile);
        setAuthCookies(activeProfile.role, activeProfile.id);
      } else {
        const cookies = document.cookie.split(";").reduce((acc, c) => {
          const [key, val] = c.trim().split("=");
          acc[key] = val;
          return acc;
        }, {} as Record<string, string>);

        if (cookies[COOKIE_ROLE_KEY] === "admin") {
          setProfile(DEFAULT_ACCOUNTS.admin.profile);
        } else if (cookies[COOKIE_ROLE_KEY] === "buyer") {
          setProfile(DEFAULT_ACCOUNTS.buyer.profile);
        }
      }
    } catch (e) {
      console.error("Auth initialization error:", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  const getAllRegisteredBuyers = (): StoredUser[] => {
    try {
      const storedUsersRaw = localStorage.getItem("greenwave_users_db");
      const usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];
      return usersDb.filter((u) => u.role === "buyer");
    } catch {
      return [];
    }
  };

  const updateUserApprovalStatus = (userId: string, newStatus: BuyerApprovalStatus) => {
    try {
      const storedUsersRaw = localStorage.getItem("greenwave_users_db");
      let usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];
      
      usersDb = usersDb.map((u) => {
        if (u.id === userId) {
          const updatedProfile: Profile = {
            ...u.profile,
            approval_status: newStatus,
          };
          return {
            ...u,
            profile: updatedProfile,
          };
        }
        return u;
      });

      localStorage.setItem("greenwave_users_db", JSON.stringify(usersDb));

      // If active user is this user, update active user state
      if (profile && profile.id === userId) {
        const updatedProfile = { ...profile, approval_status: newStatus };
        setProfile(updatedProfile);
        localStorage.setItem("greenwave_active_user", JSON.stringify(updatedProfile));
      }
    } catch (e) {
      console.error("Error updating approval status:", e);
    }
  };

  const loginBuyer = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // 1. SQL Injection & Malicious Pattern Detection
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
        error: "Security Exception: Malicious SQL syntax or illegal characters detected in authentication credentials.",
      };
    }

    // 2. Brute Force Protection & Temporary Lockout Check
    const lockoutStatus = bruteForceProtector.isLockedOut(cleanEmail);
    if (lockoutStatus.locked) {
      securityLogger.log({
        type: "BRUTE_FORCE_LOCKOUT",
        severity: "high",
        ip: "client-auth-layer",
        path: "/login",
        method: "POST",
        description: `Blocked login attempt for locked account: ${cleanEmail}. Lockout remaining: ${lockoutStatus.remainingSeconds}s`,
      });
      return {
        success: false,
        error: `Account temporarily locked due to excessive failed attempts. Please retry in ${lockoutStatus.remainingSeconds} seconds.`,
      };
    }

    const storedUsersRaw = localStorage.getItem("greenwave_users_db");
    const usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

    const user = usersDb.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      const attempt = bruteForceProtector.recordFailedAttempt(cleanEmail);
      securityLogger.log({
        type: "AUTH_FAILURE",
        severity: "medium",
        ip: "client-auth-layer",
        path: "/login",
        method: "POST",
        description: `Failed login attempt: Account not found for ${cleanEmail}. Remaining attempts: ${attempt.attemptsRemaining}`,
      });
      return {
        success: false,
        error: attempt.locked
          ? `Account locked due to consecutive failures. Please retry in ${attempt.remainingSeconds}s.`
          : `No verified Australian B2B account found with this corporate email. (${attempt.attemptsRemaining} attempts remaining)`,
      };
    }

    if (user.role !== "buyer") {
      return {
        success: false,
        error: "This account has Administrator privileges. Please use the Greenwave Staff Security Gateway at /admin/login.",
      };
    }

    if (user.password !== cleanPassword) {
      const attempt = bruteForceProtector.recordFailedAttempt(cleanEmail);
      securityLogger.log({
        type: "AUTH_FAILURE",
        severity: "medium",
        ip: "client-auth-layer",
        path: "/login",
        method: "POST",
        description: `Invalid password attempt for ${cleanEmail}. Remaining attempts: ${attempt.attemptsRemaining}`,
      });
      return {
        success: false,
        error: attempt.locked
          ? `Account locked due to consecutive failures. Please retry in ${attempt.remainingSeconds}s.`
          : `Invalid password. Please check your credentials. (${attempt.attemptsRemaining} attempts remaining)`,
      };
    }

    // Success: Clear failed attempts and establish session
    bruteForceProtector.recordSuccessfulAttempt(cleanEmail);
    setProfile(user.profile);
    localStorage.setItem("greenwave_active_user", JSON.stringify(user.profile));
    setAuthCookies("buyer", user.id);

    return { success: true };
  };

  const loginAdmin = async (
    email: string,
    password: string,
    securityPin?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const cleanPin = securityPin?.trim();

    // 1. SQL Injection & Malicious Pattern Detection
    if (containsSqlInjection(cleanEmail) || containsSqlInjection(cleanPassword) || (cleanPin && containsSqlInjection(cleanPin))) {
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

    // 2. Admin Brute Force Protection
    const lockoutStatus = bruteForceProtector.isLockedOut(`admin_${cleanEmail}`);
    if (lockoutStatus.locked) {
      securityLogger.log({
        type: "BRUTE_FORCE_LOCKOUT",
        severity: "high",
        ip: "client-auth-layer",
        path: "/admin/login",
        method: "POST",
        description: `Staff Gateway locked for ${cleanEmail}. Lockout remaining: ${lockoutStatus.remainingSeconds}s`,
      });
      return {
        success: false,
        error: `Administrative gateway locked due to repeated failed authentications. Try again in ${lockoutStatus.remainingSeconds} seconds.`,
      };
    }

    const storedUsersRaw = localStorage.getItem("greenwave_users_db");
    const usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

    const user = usersDb.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      const attempt = bruteForceProtector.recordFailedAttempt(`admin_${cleanEmail}`);
      securityLogger.log({
        type: "UNAUTHORIZED_ADMIN_ATTEMPT",
        severity: "high",
        ip: "client-auth-layer",
        path: "/admin/login",
        method: "POST",
        description: `Unauthorized staff identity attempt: ${cleanEmail}`,
      });
      return {
        success: false,
        error: "Unauthorized staff identity. Access is restricted to authorized operations directors.",
      };
    }

    if (user.role !== "admin") {
      return {
        success: false,
        error: "Access Denied: Standard B2B Buyer accounts cannot access the administrative command center.",
      };
    }

    if (user.password !== cleanPassword) {
      const attempt = bruteForceProtector.recordFailedAttempt(`admin_${cleanEmail}`);
      securityLogger.log({
        type: "AUTH_FAILURE",
        severity: "high",
        ip: "client-auth-layer",
        path: "/admin/login",
        method: "POST",
        description: `Invalid admin password for ${cleanEmail}. Attempts left: ${attempt.attemptsRemaining}`,
      });
      return {
        success: false,
        error: attempt.locked
          ? `Administrative gateway locked. Please retry in ${attempt.remainingSeconds}s.`
          : `Authentication failed: Invalid administrator security passphrase. (${attempt.attemptsRemaining} attempts left)`,
      };
    }

    if (user.securityPin && cleanPin && user.securityPin !== cleanPin) {
      const attempt = bruteForceProtector.recordFailedAttempt(`admin_${cleanEmail}`);
      return {
        success: false,
        error: `Two-Factor Verification Failed: Security PIN mismatch. (${attempt.attemptsRemaining} attempts left)`,
      };
    }

    // Success
    bruteForceProtector.recordSuccessfulAttempt(`admin_${cleanEmail}`);
    setProfile(user.profile);
    localStorage.setItem("greenwave_active_user", JSON.stringify(user.profile));
    setAuthCookies("admin", user.id);

    return { success: true };
  };

  const registerBuyer = async (data: RegisterBuyerData): Promise<{ success: boolean; error?: string }> => {
    // 1. SQL Injection & Malicious Input Validation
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

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanAbn = data.abn.replace(/\s+/g, "");

    // 2. Validate and Check Username Uniqueness using Bloom Search Algorithm
    let chosenUsername = data.username ? globalBloomFilter.normalize(data.username) : "";
    if (!chosenUsername) {
      // Derive clean handle from email or company name
      chosenUsername = cleanEmail.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 20);
    }

    if (chosenUsername.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(chosenUsername)) {
      return {
        success: false,
        error: "Username must be 3-30 characters long and can only contain letters, numbers, underscores, and dots.",
      };
    }

    const storedUsersRaw = localStorage.getItem("greenwave_users_db");
    const usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

    // Exact lookup callback for Bloom filter false-positive verification
    const exactLookup = (user: string): boolean => {
      return usersDb.some((u) => (u.profile.username || "").toLowerCase() === user);
    };

    const bloomCheck = globalBloomFilter.checkAvailability(chosenUsername, exactLookup);
    if (!bloomCheck.available) {
      return {
        success: false,
        error: `The username "@${chosenUsername}" is already reserved. Please select another distinctive handle for administrative management.`,
      };
    }

    if (!/^\d{11}$/.test(cleanAbn)) {
      return {
        success: false,
        error: "Invalid ABN format. Australian Business Numbers must contain exactly 11 numeric digits.",
      };
    }

    if (data.password.length < 8) {
      return {
        success: false,
        error: "Security requirement: Password must be at least 8 characters in length.",
      };
    }

    if (usersDb.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return {
        success: false,
        error: "An enterprise account with this corporate email already exists. Please sign in.",
      };
    }

    const formattedAbn = `${cleanAbn.slice(0, 2)} ${cleanAbn.slice(2, 5)} ${cleanAbn.slice(5, 8)} ${cleanAbn.slice(8, 11)}`;

    // Newly registered buyers start as 'pending' approval with distinctive username
    const newProfile: Profile = {
      id: "buyer-" + Math.random().toString(36).substring(2, 9),
      role: "buyer",
      username: chosenUsername,
      approval_status: "pending",
      company_name: data.company_name.trim(),
      contact_name: data.contact_name.trim(),
      abn: formattedAbn,
      created_at: new Date().toISOString(),
    };

    const newUser: StoredUser = {
      id: newProfile.id,
      email: cleanEmail,
      password: data.password.trim(),
      role: "buyer",
      profile: newProfile,
    };

    usersDb.push(newUser);
    localStorage.setItem("greenwave_users_db", JSON.stringify(usersDb));

    // Add newly reserved handle to the Bloom Filter index
    globalBloomFilter.add(chosenUsername);

    // Auto-login newly registered buyer (with pending status)
    setProfile(newProfile);
    localStorage.setItem("greenwave_active_user", JSON.stringify(newProfile));
    setAuthCookies("buyer", newProfile.id);

    return { success: true };
  };

  const logout = (redirectTo: string = "/") => {
    setProfile(null);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("greenwave_active_user");
        sessionStorage.clear();
      } catch (e) {
        console.error("Storage clear error on logout:", e);
      }
    }
    clearAuthCookies();
    if (typeof window !== "undefined") {
      window.location.href = redirectTo;
    }
  };

  const checkUsernameWithBloom = (username: string): BloomSearchResult => {
    const storedUsersRaw = typeof window !== "undefined" ? localStorage.getItem("greenwave_users_db") : null;
    const usersDb: StoredUser[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

    const exactLookup = (cleanUser: string): boolean => {
      const isTakenInDb = usersDb.some((u) => (u.profile.username || "").toLowerCase() === cleanUser);
      const isTakenInDefaults = [
        DEFAULT_ACCOUNTS.buyer.profile.username?.toLowerCase(),
        DEFAULT_ACCOUNTS.pendingBuyer.profile.username?.toLowerCase(),
        DEFAULT_ACCOUNTS.admin.profile.username?.toLowerCase(),
        "admin",
        "root",
        "support",
      ].includes(cleanUser);
      return isTakenInDb || isTakenInDefaults;
    };

    return globalBloomFilter.checkAvailability(username, exactLookup);
  };

  const role = profile?.role || null;
  const isAuthenticated = !!profile;
  const isAdmin = profile?.role === "admin";
  const isBuyer = profile?.role === "buyer";
  const isApprovedBuyer = isBuyer && (profile?.approval_status === "approved" || !profile?.approval_status);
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
