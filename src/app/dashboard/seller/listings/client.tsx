"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  PlusCircle,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { SellerGate, useSellerAccess } from "@/components/dashboard/seller-guard";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatPrice } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  "all",
  "pending",
  "approved",
  "rejected",
  "sold",
] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number];

export default function SellerListingsPage() {
  const { user, approved } = useSellerAccess();
  const { data: listings, loading, error, reload } = useApi<Listing[]>(
    approved ? "/api/seller/listings" : null,
    [],
    true,
  );
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = {
    all: listings.length,
    pending: listings.filter((l) => l.status === "pending").length,
    approved: listings.filter((l) => l.status === "approved").length,
    rejected: listings.filter((l) => l.status === "rejected").length,
    sold: listings.filter((l) => l.status === "sold").length,
  };

  const needle = query.trim().toLowerCase();
  const visible = listings.filter(
    (listing) =>
      (filter === "all" || listing.status === filter) &&
      (!needle || listing.title.toLowerCase().includes(needle)),
  );

  const remove = async (listing: Listing) => {
    if (
      !window.confirm(
        `Delete "${listing.title}"? Listings with existing orders are hidden but order history is kept.`,
      )
    ) {
      return;
    }
    setBusyId(listing.id);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/seller/listings/${listing.id}`,
        { method: "DELETE", auth: true },
      );
      toast.success(res.message ?? "Listing deleted");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title="My listings"
        description="Track approval status, edit details and remove items you no longer want to sell."
        actions={
          <ButtonLink
            href="/dashboard/seller/listings/create"
            className="h-10 rounded-full px-5"
          >
            <PlusCircle className="size-4" /> Create listing
          </ButtonLink>
        }
      />

      <SellerGate user={user} approved={approved}>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-2xl border border-border/80 bg-card"
              />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="You haven't listed anything yet"
            description="Create your first listing with clear photos, an honest description and a fair price. Every listing is reviewed by an admin before going live."
            action={
              <ButtonLink
                href="/dashboard/seller/listings/create"
                className="h-10 rounded-full px-5"
              >
                <PlusCircle className="size-4" /> Create your first listing
              </ButtonLink>
            }
          />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm sm:flex-row sm:items-center">
              <div className="flex flex-1 gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {STATUS_FILTERS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilter(status)}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                      filter === status
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    {status === "all" ? "All" : status}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                        filter === status
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-secondary text-muted-foreground",
                      )}
                    >
                      {counts[status]}
                    </span>
                  </button>
                ))}
              </div>
              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search your listings…"
                  aria-label="Search your listings"
                  className="h-10 rounded-full bg-background pl-9"
                />
              </div>
            </div>

            {visible.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="No listings match this view"
                description="Try another status filter or clear your search to see all of your listings."
                action={
                  <Button
                    variant="outline"
                    className="h-10 rounded-full px-5"
                    onClick={() => {
                      setFilter("all");
                      setQuery("");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {visible.map((listing) => {
                  const busy = busyId === listing.id;
                  const canEdit = listing.status !== "sold";
                  const image = listing.images?.[0];
                  return (
                    <article
                      key={listing.id}
                      className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="block h-32 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-44">
                          <SafeImage
                            src={image}
                            alt={listing.title}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              {listing.status === "approved" ? (
                                <Link
                                  href={`/listings/${listing.id}`}
                                  className="inline-flex items-start gap-1 font-heading text-base font-semibold leading-snug hover:text-primary"
                                >
                                  {listing.title}
                                  <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                                </Link>
                              ) : (
                                <p className="font-heading text-base font-semibold leading-snug">
                                  {listing.title}
                                </p>
                              )}
                              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                {listing.category?.name && (
                                  <span>{listing.category.name}</span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="size-3.5" /> {listing.location}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Eye className="size-3.5" /> {listing.views ?? 0} views
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <ShoppingBag className="size-3.5" />{" "}
                                  {listing.orderCount ?? 0} order
                                  {(listing.orderCount ?? 0) === 1 ? "" : "s"}
                                </span>
                              </p>
                            </div>
                            <p className="font-heading text-lg font-semibold text-primary">
                              {formatPrice(listing.price)}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge value={listing.status} />
                            <StatusBadge value={listing.condition} />
                            {listing.isFeatured && <StatusBadge value="featured" tone="violet" />}
                            <span className="text-xs text-muted-foreground">
                              {listing.status === "pending"
                                ? `Submitted ${formatDate(listing.updatedAt || listing.createdAt)}`
                                : `Updated ${formatDate(listing.updatedAt || listing.createdAt)}`}
                            </span>
                          </div>

                          {listing.status === "pending" && (
                            <p className="rounded-xl bg-brand-saffron/12 px-3 py-2 text-xs leading-relaxed text-foreground">
                              This listing is waiting for admin approval and is hidden
                              from buyers until it&apos;s approved.
                            </p>
                          )}
                          {listing.status === "rejected" && (
                            <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs leading-relaxed text-destructive">
                              Not approved. Update the photos or description and save to
                              resubmit it for review.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                        {canEdit && (
                          <ButtonLink
                            href={`/dashboard/seller/listings/${listing.id}/edit`}
                            variant="outline"
                            size="sm"
                            className="rounded-full"
                          >
                            <Pencil className="size-3.5" /> Edit
                          </ButtonLink>
                        )}
                        {listing.status === "approved" && (
                          <ButtonLink
                            href={`/listings/${listing.id}`}
                            variant="ghost"
                            size="sm"
                            className="rounded-full"
                          >
                            <ExternalLink className="size-3.5" /> View live
                          </ButtonLink>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => void remove(listing)}
                          className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                          {busy ? "Deleting…" : "Delete"}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </SellerGate>
    </div>
  );
}
