"use client";

import Link from "next/link";
import { ExternalLink, Star } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { RatingStars } from "@/components/rating-stars";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { useApi } from "@/hooks/use-api";
import { formatDate } from "@/lib/api";
import type { Review } from "@/lib/types";

export default function UserReviewsPage() {
  const { data: reviews, loading, error, reload } = useApi<Review[]>(
    "/api/reviews/mine",
    [],
    true,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My reviews"
        description="Reviews help sellers build trust and guide fellow buyers. You can review each delivered order once."
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="Once an order is marked delivered, open the order and share how it went."
          action={
            <ButtonLink href="/dashboard/user/orders" className="h-10 rounded-full px-5">
              View my orders
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const listingTitle = review.listing?.title ?? "Listing unavailable";
            const sellerName =
              review.seller?.businessName ||
              review.seller?.name ||
              "Bechedaw seller";
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="block h-24 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-28">
                    <SafeImage src={review.listing?.image} alt={listingTitle} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        {review.listing ? (
                          <Link
                            href={`/listings/${review.listingId}`}
                            className="font-heading text-base font-semibold leading-snug hover:text-primary"
                          >
                            {listingTitle}
                          </Link>
                        ) : (
                          <p className="font-heading text-base font-semibold leading-snug">
                            {listingTitle}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Sold by {sellerName}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <RatingStars rating={review.rating} />
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      “{review.comment}”
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <ButtonLink
                        href={`/dashboard/user/orders/${review.orderId}`}
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                      >
                        <ExternalLink className="size-3.5" /> View order
                      </ButtonLink>
                      {review.listing && (
                        <ButtonLink
                          href={`/listings/${review.listingId}`}
                          variant="ghost"
                          size="sm"
                          className="rounded-full"
                        >
                          View listing
                        </ButtonLink>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
