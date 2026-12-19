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

function mapSessionUser(raw: Record<string, unknown>): AppUser {
  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? "Member"),
    email: String(raw.email ?? ""),
    image: (raw.image as string | null) ?? null,
    profileImage: (raw.profileImage as string | null) ?? null,
    role: (raw.role as AppUser["role"]) ?? "user",
    sellerStatus: (raw.sellerStatus as AppUser["sellerStatus"]) ?? null,
    businessName: (raw.businessName as string | undefined) ?? undefined,
    isBanned: Boolean(raw.isBanned),
    isSuspended: Boolean(raw.isSuspended),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: sessionPending, refetch } = useSession();
  const [profileState, setProfileState] = useState<{
    userId: string;
    user: AppUser;
  } | null>(null);
  const router = useRouter();

  const sessionUser = session?.user;
  const sessionUserId = sessionUser
    ? String((sessionUser as unknown as { id?: string }).id ?? "")
    : null;

  useEffect(() => {
    if (sessionPending || !sessionUserId || !sessionUser) return;
    const raw = sessionUser as unknown as Record<string, unknown>;
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{ success: boolean; data: AppUser }>("/api/users/me", {
          auth: true,
        });
        if (active) setProfileState({ userId: sessionUserId, user: res.data });
      } catch {
        // Fall back to the BetterAuth session user if the API is unreachable.
        if (active) setProfileState({ userId: sessionUserId, user: mapSessionUser(raw) });
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionPending, sessionUserId, sessionUser]);

  const user =
    sessionUserId && profileState?.userId === sessionUserId ? profileState.user : null;

  const refresh = useCallback(async () => {
    clearTokenCache();
    const result = (await refetch()) as
      | { data?: { user?: Record<string, unknown> } | null }
      | undefined;
    const nextRaw = result?.data?.user;
    const nextId = nextRaw ? String(nextRaw.id ?? "") : "";
    if (!nextRaw || !nextId) {
      setProfileState(null);
      return;
    }
    try {
      const res = await apiFetch<{ success: boolean; data: AppUser }>("/api/users/me", {
        auth: true,
      });
      setProfileState({ userId: nextId, user: res.data });
    } catch {
      setProfileState({ userId: nextId, user: mapSessionUser(nextRaw) });
    }
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // ignore sign-out network errors
    }
    clearTokenCache();
    setProfileState(null);
    toast.success("You have been logged out");
    router.push("/");
    router.refresh();
  }, [router]);

  const isPending = sessionPending || (Boolean(sessionUserId) && !user);
  const isAuthenticated = Boolean(sessionUserId);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isPending,
      isAuthenticated,
      isAdmin: user?.role === "admin",
      isSeller: user?.role === "seller",
      isApprovedSeller:
        user?.role === "seller" &&
        user.sellerStatus === "approved" &&
        !user.isSuspended,
      refresh,
      logout,
    }),
    [user, isPending, isAuthenticated, refresh, logout],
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
