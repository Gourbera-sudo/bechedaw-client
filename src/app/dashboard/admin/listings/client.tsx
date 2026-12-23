"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  ClipboardList,
  ExternalLink,
  Eye,
  MapPin,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/pagination";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatPrice } from "@/lib/api";
import type { Category, Listing, Pagination as PaginationMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminListingsResponse {
  items: Listing[];
  pagination: PaginationMeta;
}

const EMPTY_LISTINGS: AdminListingsResponse = {
  items: [],
  pagination: {
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

const SELECT_CLASS =
  "h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto";

export default function AdminListingsPage() {
  const [status, setStatus] = useState("");
  const [condition, setCondition] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sort, setSort] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "9");
    if (status) params.set("status", status);
    if (condition) params.set("condition", condition);
    if (categoryId) params.set("categoryId", categoryId);
    if (sort) params.set("sort", sort);
    if (search) params.set("search", search);
    return `/api/admin/listings?${params.toString()}`;
  }, [page, status, condition, categoryId, sort, search]);

  const {
    data: response,
    loading,
    error,
    reload,
  } = useApi<AdminListingsResponse>(path, EMPTY_LISTINGS, true);
  const { data: categories } = useApi<Category[]>("/api/admin/categories", [], true);

  const listings = response.items;
  const pagination = response.pagination;

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setStatus("");
    setCondition("");
    setCategoryId("");
    setSort("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const hasFilters = Boolean(status || condition || categoryId || sort || search);

  const act = async (
    listing: Listing,
    action: "approve" | "reject" | "feature" | "delete",
  ) => {
    if (action === "reject") {
      if (
        !window.confirm(
          `Reject "${listing.title}"? The seller will be notified and can edit and resubmit it.`,
        )
      ) {
        return;
      }
    }
    if (action === "delete") {
      if (
        !window.confirm(
          `Remove "${listing.title}" from the marketplace? Listings with existing orders are hidden but order history is kept.`,
        )
      ) {
        return;
      }
    }
    setBusyId(listing.id);
    try {
      let res: { success: boolean; message?: string };
      if (action === "delete") {
        res = await apiFetch(`/api/admin/listings/${listing.id}`, {
          method: "DELETE",
          auth: true,
        });
      } else if (action === "feature") {
        res = await apiFetch(`/api/admin/listings/${listing.id}/feature`, {
          method: "PATCH",
          auth: true,
          body: { featured: !listing.isFeatured },
        });
      } else {
        res = await apiFetch(`/api/admin/listings/${listing.id}/${action}`, {
          method: "PATCH",
          auth: true,
        });
      }
      toast.success(res.message ?? "Listing updated");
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
        eyebrow="Admin console"
        title="Listings moderation"
        description="Approve new listings before they go live, reject policy violations, feature standout finds and remove anything unsafe."
      />

      <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search titles or descriptions…"
              aria-label="Search listings"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl px-5">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className={SELECT_CLASS}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending approval</option>
            <option value="approved">Approved & live</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
            <option value="active">Active</option>
          </select>
          <select
            value={condition}
            onChange={(event) => {
              setCondition(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by condition"
            className={SELECT_CLASS}
          >
            <option value="">All conditions</option>
            <option value="new">New</option>
            <option value="like-new">Like new</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
          <select
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className={SELECT_CLASS}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            aria-label="Sort listings"
            className={SELECT_CLASS}
          >
            <option value="">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          {hasFilters && (
            <Button
              variant="ghost"
              className="h-10 rounded-xl px-3 text-muted-foreground"
              onClick={clearFilters}
            >
              <X className="size-4" /> Clear
            </Button>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {loading ? "Loading…" : `${pagination.total} listing${pagination.total === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-96 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            status === "pending" && !search
              ? "No listings waiting for approval"
              : "No listings match these filters"
          }
          description={
            status === "pending" && !search
              ? "You're all caught up. New listings submitted by sellers will appear here."
              : "Try clearing filters or searching for something else."
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                className="h-10 rounded-full px-5"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => {
              const busy = busyId === listing.id;
              const sellerName =
                listing.seller?.businessName || listing.seller?.name || "Bechedaw seller";
              return (
                <article
                  key={listing.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
                >
                  <div className="relative h-40 w-full bg-secondary">
                    <SafeImage
                      src={listing.images?.[0]}
                      alt={listing.title}
                    />
                    <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
                      <StatusBadge value={listing.status} />
                      <StatusBadge value={listing.condition} />
                    </div>
                    {listing.isFeatured && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground shadow-sm">
                        <Star className="size-3 fill-current" /> Featured
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-heading text-base font-semibold leading-snug">
                        {listing.title}
                      </h2>
                      <p className="shrink-0 font-heading text-base font-semibold text-primary">
                        {formatPrice(listing.price)}
                      </p>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {listing.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {listing.category?.name && <span>{listing.category.name}</span>}
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" /> {listing.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3.5" /> {listing.views ?? 0}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Seller: <span className="font-medium text-foreground">{sellerName}</span>
                      {listing.seller?.address ? ` · ${listing.seller.address}` : ""}
                    </p>
                    <p className="text-[11px] text-muted-foreground/80">
                      Created {formatDate(listing.createdAt)}
                      {listing.status !== "pending" &&
                        ` · Updated ${formatDate(listing.updatedAt)}`}
                    </p>

                    <div className="mt-auto flex flex-wrap gap-2 border-t border-border/70 pt-3">
                      {(listing.status === "pending" || listing.status === "rejected") && (
                        <Button
                          size="sm"
                          disabled={busy}
                          className="rounded-full"
                          onClick={() => void act(listing, "approve")}
                        >
                          <Check className="size-3.5" /> Approve
                        </Button>
                      )}
                      {listing.status === "approved" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            className="rounded-full"
                            onClick={() => void act(listing, "feature")}
                          >
                            <Star
                              className={cn(
                                "size-3.5",
                                listing.isFeatured && "fill-brand-saffron text-brand-saffron",
                              )}
                            />
                            {listing.isFeatured ? "Unfeature" : "Feature"}
                          </Button>
                          <ButtonLinkLike listingId={listing.id} />
                        </>
                      )}
                      {(listing.status === "pending" || listing.status === "approved") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => void act(listing, "reject")}
                        >
                          <X className="size-3.5" /> Reject
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => void act(listing, "delete")}
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}

function ButtonLinkLike({ listingId }: { listingId: string }) {
  return (
    <Link
      href={`/listings/${listingId}`}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[0.8rem] font-medium transition-colors hover:bg-muted"
    >
      <ExternalLink className="size-3.5" /> View live
    </Link>
  );
}
