"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ExternalLink,
  MessageSquareQuote,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Pagination } from "@/components/pagination";
import { RatingStars } from "@/components/rating-stars";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatPrice } from "@/lib/api";
import type { Pagination as PaginationMeta, Review } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminReviewsResponse {
  items: Review[];
  pagination: PaginationMeta;
}

const EMPTY_REVIEWS: AdminReviewsResponse = {
  items: [],
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

const RATINGS = ["", "5", "4", "3", "2", "1"] as const;

export default function AdminReviewsPage() {
  const [rating, setRating] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    if (rating) params.set("rating", rating);
    if (search) params.set("search", search);
    return `/api/admin/reviews?${params.toString()}`;
  }, [page, rating, search]);

  const {
    data: response,
    loading,
    error,
    reload,
  } = useApi<AdminReviewsResponse>(path, EMPTY_REVIEWS, true);

  const reviews = response.items;
  const pagination = response.pagination;
  const hasFilters = Boolean(rating || search);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setRating("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const remove = async (review: Review) => {
    const reviewerName = review.reviewer?.name ?? "this buyer";
    if (
      !window.confirm(
        `Remove ${reviewerName}'s ${review.rating}-star review? The reviewer will be notified and the seller's rating will update.`,
      )
    ) {
      return;
    }
    setBusyId(review.id);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/reviews/${review.id}`,
        { method: "DELETE", auth: true },
      );
      toast.success(res.message ?? "Review removed");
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
        title="Reviews moderation"
        description="Read what buyers are saying, filter low ratings to spot problems and remove reviews that break community guidelines."
      />

      <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search comments, reviewer or seller name/email…"
              aria-label="Search reviews"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl px-5">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {RATINGS.map((value) => (
              <button
                key={value || "all"}
                type="button"
                onClick={() => {
                  setRating(value);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  rating === value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {value ? (
                  <>
                    {value} <Star className="size-3 fill-current" />
                  </>
                ) : (
                  "All ratings"
                )}
              </button>
            ))}
          </div>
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
            {loading
              ? "Loading…"
              : `${pagination.total} review${pagination.total === 1 ? "" : "s"}`}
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
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title={
            rating === "1" || rating === "2"
              ? "No low-rated reviews found"
              : "No reviews found"
          }
          description={
            hasFilters
              ? "No reviews match these filters. Try a different rating or clear the search."
              : "Reviews from buyers will appear here once delivered orders are rated."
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
          <div className="space-y-4">
            {reviews.map((review) => {
              const busy = busyId === review.id;
              const reviewerName = review.reviewer?.name ?? "Bechedaw buyer";
              const sellerName =
                review.seller?.businessName ||
                review.seller?.name ||
                "Bechedaw seller";
              const listingTitle = review.listing?.title ?? "Listing unavailable";
              return (
                <article
                  key={review.id}
                  className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {review.listing && (
                      <Link
                        href={`/listings/${review.listing.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block h-24 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-28"
                      >
                        <SafeImage src={review.listing.image} alt={listingTitle} />
                      </Link>
                    )}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          {review.listing ? (
                            <Link
                              href={`/listings/${review.listing.id}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-start gap-1 font-heading text-base font-semibold leading-snug hover:text-primary"
                            >
                              {listingTitle}
                              <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                            </Link>
                          ) : (
                            <p className="font-heading text-base font-semibold leading-snug">
                              {listingTitle}
                            </p>
                          )}
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Order #{review.orderId.slice(-8).toUpperCase()} ·{" "}
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                        {review.order && (
                          <StatusBadge value={review.order.status} />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <RatingStars rating={review.rating} />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {review.rating}/5
                        </span>
                        {review.order && (
                          <span className="text-xs text-muted-foreground">
                            · {formatPrice(review.order.amount)} order
                          </span>
                        )}
                      </div>

                      <p className="rounded-xl bg-background/70 px-3 py-2 text-sm leading-relaxed text-foreground/90">
                        “{review.comment}”
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-2">
                          <UserAvatar
                            name={reviewerName}
                            src={review.reviewer?.profileImage ?? null}
                            size="sm"
                          />
                          <span>
                            Reviewer:{" "}
                            <span className="font-semibold text-foreground">
                              {reviewerName}
                            </span>
                            {review.reviewer?.email
                              ? ` (${review.reviewer.email})`
                              : ""}
                          </span>
                        </span>
                        <span>
                          Seller:{" "}
                          <span className="font-semibold text-foreground">
                            {sellerName}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Review ID: {review.id}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      className="ml-auto rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => void remove(review)}
                    >
                      <Trash2 className="size-3.5" />
                      {busy ? "Removing…" : "Remove review"}
                    </Button>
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
