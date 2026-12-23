"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  Mail,
  Phone,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  Store,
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

interface AdminSeller extends AppUser {
  listings?: number;
  approvedListings?: number;
  soldListings?: number;
  orders?: number;
  revenue?: number;
}

const STATUS_FILTERS = ["all", "pending", "approved", "rejected"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

export default function AdminSellersPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search) params.set("search", search);
    const query = params.toString();
    return `/api/admin/sellers${query ? `?${query}` : ""}`;
  }, [statusFilter, search]);

  const { data: sellers, loading, error, reload } = useApi<AdminSeller[]>(
    path,
    [],
    true,
  );

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  const setSuspended = async (seller: AdminSeller, suspended: boolean) => {
    if (
      suspended &&
      !window.confirm(
        `Suspend ${seller.businessName || seller.name}? Their selling tools will be locked and existing listings are hidden from new buyers.`,
      )
    ) {
      return;
    }
    setBusy(`${seller.id}:suspend`);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/sellers/${seller.id}/suspend`,
        { method: "PATCH", auth: true, body: { suspended } },
      );
      toast.success(res.message ?? (suspended ? "Seller suspended" : "Seller reinstated"));
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const setBanned = async (seller: AdminSeller, banned: boolean) => {
    if (
      banned &&
      !window.confirm(
        `Ban ${seller.businessName || seller.name}? They will be blocked from signing in and using Bechedaw.`,
      )
    ) {
      return;
    }
    setBusy(`${seller.id}:ban`);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/sellers/${seller.id}/ban`,
        { method: "PATCH", auth: true, body: { banned } },
      );
      toast.success(res.message ?? (banned ? "Seller banned" : "Seller unbanned"));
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
        title="Manage sellers"
        description="Track seller performance, suspend accounts that break the rules and reinstate them once resolved."
      />

      <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by name, email or shop name…"
              aria-label="Search sellers"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl px-5">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                statusFilter === status
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {status === "all" ? "All sellers" : status}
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
            {loading ? "Loading…" : `${sellers.length} seller account${sellers.length === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : sellers.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No seller accounts found"
          description={
            search || statusFilter !== "all"
              ? "Try a different status filter or clear the search."
              : "Seller accounts and applications will appear here as people join."
          }
        />
      ) : (
        <div className="space-y-4">
          {sellers.map((seller) => {
            const isSellerRole = seller.role === "seller";
            const suspendedBusy = busy === `${seller.id}:suspend`;
            const bannedBusy = busy === `${seller.id}:ban`;
            return (
              <article
                key={seller.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <UserAvatar
                      name={seller.businessName || seller.name}
                      src={seller.profileImage ?? seller.image ?? null}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-heading text-lg font-semibold leading-tight">
                          {seller.businessName || seller.name}
                        </h2>
                        <StatusBadge
                          value={seller.sellerStatus ?? "pending"}
                        />
                        <StatusBadge
                          value={seller.role}
                          tone={isSellerRole ? "blue" : "slate"}
                        />
                        {seller.isSuspended && <StatusBadge value="suspended" />}
                        {seller.isBanned && <StatusBadge value="banned" />}
                      </div>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>
                          Contact:{" "}
                          <span className="font-medium text-foreground">
                            {seller.name}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Mail className="size-3.5" /> {seller.email}
                        </span>
                        {seller.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3.5" /> {seller.phone}
                          </span>
                        )}
                        <span>Joined {formatDate(seller.createdAt)}</span>
                      </p>
                      {seller.businessDescription && (
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                          {seller.businessDescription}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {!isSellerRole && seller.sellerStatus === "pending" && (
                      <ButtonLink
                        href="/dashboard/admin/seller-applications"
                        size="sm"
                        className="h-9 rounded-full px-4"
                      >
                        <BadgeCheck className="size-3.5" /> Review application
                      </ButtonLink>
                    )}
                    {isSellerRole && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy !== null || seller.isBanned}
                        className={cn(
                          "h-9 rounded-full px-4",
                          seller.isSuspended &&
                            "text-emerald-700 hover:bg-emerald-600/10 hover:text-emerald-800",
                        )}
                        onClick={() =>
                          void setSuspended(seller, !seller.isSuspended)
                        }
                      >
                        {seller.isSuspended ? (
                          <RotateCcw className="size-3.5" />
                        ) : (
                          <ShieldAlert className="size-3.5" />
                        )}
                        {suspendedBusy
                          ? "Saving…"
                          : seller.isSuspended
                            ? "Reinstate seller"
                            : "Suspend seller"}
                      </Button>
                    )}
                    {seller.role !== "admin" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy !== null}
                        className={cn(
                          "h-9 rounded-full px-4",
                          seller.isBanned
                            ? "text-emerald-700 hover:bg-emerald-600/10 hover:text-emerald-800"
                            : "text-destructive hover:bg-destructive/10 hover:text-destructive",
                        )}
                        onClick={() => void setBanned(seller, !seller.isBanned)}
                      >
                        {seller.isBanned ? (
                          <ShieldCheck className="size-3.5" />
                        ) : (
                          <ShieldBan className="size-3.5" />
                        )}
                        {bannedBusy
                          ? "Saving…"
                          : seller.isBanned
                            ? "Unban account"
                            : "Ban account"}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border/70 pt-4 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    { label: "Listings", value: String(seller.listings ?? 0) },
                    {
                      label: "Approved listings",
                      value: String(seller.approvedListings ?? 0),
                    },
                    { label: "Sold listings", value: String(seller.soldListings ?? 0) },
                    { label: "Orders", value: String(seller.orders ?? 0) },
                    { label: "Revenue", value: formatPrice(seller.revenue ?? 0) },
                    {
                      label: "Account state",
                      value: seller.isBanned
                        ? "Banned"
                        : seller.isSuspended
                          ? "Suspended"
                          : "Active",
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl bg-background/70 px-3 py-2.5"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {stat.label}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
