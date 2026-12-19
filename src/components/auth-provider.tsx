"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { apiFetch, clearTokenCache } from "@/lib/api";
import type { AppUser } from "@/lib/types";

interface AuthContextValue {
  user: AppUser | null;
  isPending: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isSeller: boolean;
  isApprovedSeller: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: sessionPending, refetch } = useSession();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const router = useRouter();

  const sessionUser = session?.user;

  const loadProfile = useCallback(async () => {
    if (!sessionUser) {
      setProfile(null);
      return;
    }
    setProfileLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: AppUser }>("/api/users/me", {
        auth: true,
      });
      setProfile(res.data);
    } catch {
      // Fall back to the BetterAuth session user if the API is unreachable.
      const fallback = sessionUser as unknown as Record<string, unknown>;
      setProfile({
        id: String(fallback.id),
        name: String(fallback.name ?? "Member"),
        email: String(fallback.email ?? ""),
        image: (fallback.image as string | null) ?? null,
        profileImage: (fallback.profileImage as string | null) ?? null,
        role: (fallback.role as AppUser["role"]) ?? "user",
        sellerStatus: (fallback.sellerStatus as AppUser["sellerStatus"]) ?? null,
        businessName: (fallback.businessName as string | undefined) ?? undefined,
        isBanned: Boolean(fallback.isBanned),
        isSuspended: Boolean(fallback.isSuspended),
      });
    } finally {
      setProfileLoading(false);
    }
  }, [sessionUser]);

  useEffect(() => {
    if (sessionPending) return;
    if (!sessionUser) {
      setProfile(null);
      return;
    }
    void loadProfile();
  }, [sessionPending, sessionUser, loadProfile]);

  const refresh = useCallback(async () => {
    clearTokenCache();
    await refetch();
    await loadProfile();
  }, [refetch, loadProfile]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // ignore sign-out network errors
    }
    clearTokenCache();
    setProfile(null);
    toast.success("You have been logged out");
    router.push("/");
    router.refresh();
  }, [router]);

  const user = sessionUser ? profile : null;
  const isPending = sessionPending || (Boolean(sessionUser) && profileLoading && !profile);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isPending,
      isAuthenticated: Boolean(sessionUser),
      isAdmin: user?.role === "admin",
      isSeller: user?.role === "seller",
      isApprovedSeller:
        user?.role === "seller" &&
        user.sellerStatus === "approved" &&
        !user.isSuspended,
      refresh,
      logout,
    }),
    [user, isPending, sessionUser, refresh, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

export function dashboardPathFor(user: AppUser | null): string {
  if (!user) return "/login";
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function displayName(user: AppUser | null): string {
  if (!user) return "Guest";
  if (user.role === "seller" && user.businessName) return user.businessName;
  return user.name;
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
