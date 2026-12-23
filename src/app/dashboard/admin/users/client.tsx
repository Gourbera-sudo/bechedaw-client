"use client";

import { useState, type FormEvent } from "react";
import {
  BadgeCheck,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldBan,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatPrice } from "@/lib/api";
import type { AppUser } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminUser extends AppUser {
  orderCount?: number;
  totalSpent?: number;
}

const ROLE_FILTERS = ["all", "user", "seller", "admin"] as const;
type RoleFilter = (typeof ROLE_FILTERS)[number];

function RoleBadge({ role }: { role: string }) {
  return (
    <StatusBadge
      value={role}
      tone={role === "admin" ? "violet" : role === "seller" ? "blue" : "slate"}
    />
  );
}

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const params = new URLSearchParams();
  params.set("role", roleFilter);
  if (search) params.set("search", search);
  const path = `/api/admin/users?${params.toString()}`;

  const { data: users, loading, error, reload } = useApi<AdminUser[]>(
    path,
    [],
    true,
  );

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  const toggleBan = async (user: AdminUser) => {
    const nextBanned = !user.isBanned;
    if (
      nextBanned &&
      !window.confirm(
        `Ban ${user.name}? They will be blocked from signing in and using Bechedaw.`,
      )
    ) {
      return;
    }
    setBusy(`${user.id}:ban`);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/users/${user.id}/ban`,
        { method: "PATCH", auth: true, body: { banned: nextBanned } },
      );
      toast.success(res.message ?? (nextBanned ? "User banned" : "User unbanned"));
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const promote = async (user: AdminUser) => {
    if (
      !window.confirm(
        `Promote ${user.name} to an approved seller? They will be able to create listings immediately.`,
      )
    ) {
      return;
    }
    setBusy(`${user.id}:promote`);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/users/${user.id}/promote`,
        { method: "POST", auth: true },
      );
      toast.success(res.message ?? "User promoted to approved seller");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Users"
        description="Search all accounts, review their activity, promote trusted members to sellers and ban bad actors."
      />

      <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name or email…"
              aria-label="Search users"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl px-5">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          {ROLE_FILTERS.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                roleFilter === role
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {role === "all" ? "All accounts" : `${role}s`}
            </button>
          ))}
          {search && (
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-muted-foreground"
              onClick={() => {
                setSearch("");
                setSearchInput("");
              }}
            >
              <X className="size-3.5" /> Clear search
            </Button>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {loading ? "Loading…" : `${users.length} account${users.length === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No accounts found"
          description={
            search
              ? "No users match that search in this role. Try another role or clear the search."
              : "There are no accounts with this role yet."
          }
        />
      ) : (
        <div className="space-y-4">
          {users.map((user) => {
            const canPromote =
              user.role !== "admin" &&
              !(user.role === "seller" && user.sellerStatus === "approved");
            return (
              <article
                key={user.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <UserAvatar
                      name={user.name}
                      src={user.profileImage ?? user.image ?? null}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-lg font-semibold leading-tight">
                          {user.name}
                        </h2>
                        <RoleBadge role={user.role} />
                        {user.sellerStatus && (
                          <StatusBadge value={user.sellerStatus} />
                        )}
                        {user.isBanned && <StatusBadge value="banned" />}
                        {user.isSuspended && <StatusBadge value="suspended" />}
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="size-3.5" /> {user.email}
                        </span>
                        {user.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3.5" /> {user.phone}
                          </span>
                        )}
                        <span>Joined {formatDate(user.createdAt)}</span>
                      </p>
                      {user.businessName && (
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          Business:{" "}
                          <span className="font-medium text-foreground">
                            {user.businessName}
                          </span>
                        </p>
                      )}
                      {user.address && (
                        <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="mt-0.5 size-3.5 shrink-0" /> {user.address}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {canPromote && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy !== null || user.isBanned}
                        className="h-9 rounded-full px-4"
                        onClick={() => void promote(user)}
                      >
                        <UserCheck className="size-3.5" />
                        {busy === `${user.id}:promote` ? "Promoting…" : "Promote to seller"}
                      </Button>
                    )}
                    {user.role === "seller" && (
                      <ButtonLink
                        href="/dashboard/admin/sellers"
                        variant="ghost"
                        size="sm"
                        className="h-9 rounded-full px-4"
                      >
                        <BadgeCheck className="size-3.5" /> Manage seller
                      </ButtonLink>
                    )}
                    {user.role !== "admin" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy !== null}
                        className={cn(
                          "h-9 rounded-full px-4",
                          user.isBanned
                            ? "text-emerald-700 hover:bg-emerald-600/10 hover:text-emerald-800"
                            : "text-destructive hover:bg-destructive/10 hover:text-destructive",
                        )}
                        onClick={() => void toggleBan(user)}
                      >
                        {user.isBanned ? (
                          <ShieldCheck className="size-3.5" />
                        ) : (
                          <ShieldBan className="size-3.5" />
                        )}
                        {busy === `${user.id}:ban`
                          ? "Saving…"
                          : user.isBanned
                            ? "Unban account"
                            : "Ban account"}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                  <span>
                    User ID:{" "}
                    <span className="font-mono text-foreground/80">{user.id}</span>
                  </span>
                  <span>
                    Orders:{" "}
                    <span className="font-semibold text-foreground">
                      {user.orderCount ?? 0}
                    </span>
                  </span>
                  <span>
                    Total spent:{" "}
                    <span className="font-semibold text-foreground">
                      {formatPrice(user.totalSpent ?? 0)}
                    </span>
                  </span>
                  {user.sellerStatus && (
                    <span>
                      Seller status:{" "}
                      <span className="font-semibold text-foreground">
                        {user.sellerStatus}
                      </span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
