import Link from "next/link";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { formatPrice } from "@/lib/api";
import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ListingCard({
  listing,
  className,
  showStatus = false,
  href,
}: {
  listing: Listing;
  className?: string;
  showStatus?: boolean;
  href?: string;
}) {
  const sellerName =
    listing.seller?.businessName || listing.seller?.name || "Bechedaw Seller";
  const rating = listing.sellerRating ?? listing.seller?.rating ?? 0;
  const reviewCount =
    listing.sellerReviewCount ?? listing.seller?.reviewCount ?? 0;

  return (
    <article
      className={cn(
        "card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_1px_0_0_oklch(0.3_0.05_168/4%)]",
        className,
      )}
    >
      <Link
        href={href ?? `/listings/${listing.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-secondary"
      >
        <SafeImage
          src={listing.images?.[0]}
          alt={listing.title}
          imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <StatusBadge
            value={listing.condition}
            withDot={false}
            className="bg-card/95 shadow-sm backdrop-blur"
          />
          {listing.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-saffron px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-ink shadow-sm">
              <Star className="size-3 fill-current" /> Featured
            </span>
          )}
        </div>
        {showStatus && (
          <div className="absolute right-3 top-3">
            <StatusBadge
              value={listing.status}
              className="bg-card/95 shadow-sm backdrop-blur"
            />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary/80">
          <span className="truncate">{listing.category?.name ?? "Uncategorised"}</span>
          <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
            <MapPin className="size-3.5" />
            {listing.location}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-heading line-clamp-2 text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            <Link href={href ?? `/listings/${listing.id}`}>{listing.title}</Link>
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {listing.description}
          </p>
        </div>

        <div className="mt-auto space-y-3 pt-1">
          <div className="flex items-end justify-between gap-3">
            <p className="font-heading text-2xl font-semibold tracking-tight text-primary">
              {formatPrice(listing.price)}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="size-3.5 fill-brand-saffron text-brand-saffron" />
              <span className="font-semibold text-foreground">
                {rating > 0 ? rating.toFixed(1) : "New"}
              </span>
              {reviewCount > 0 && <span>({reviewCount})</span>}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
            <span className="truncate text-xs font-medium text-muted-foreground">
              by {sellerName}
            </span>
            <Link
              href={href ?? `/listings/${listing.id}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              View Details <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card">
      <div className="aspect-[4/3] w-full animate-pulse bg-secondary" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex justify-between gap-2">
          <div className="h-3 w-20 animate-pulse rounded-full bg-secondary" />
          <div className="h-3 w-16 animate-pulse rounded-full bg-secondary" />
        </div>
        <div className="h-5 w-4/5 animate-pulse rounded-md bg-secondary" />
        <div className="h-3.5 w-full animate-pulse rounded-md bg-secondary" />
        <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-secondary" />
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="h-7 w-24 animate-pulse rounded-md bg-secondary" />
          <div className="h-7 w-24 animate-pulse rounded-full bg-secondary" />
        </div>
      </div>
    </div>
  );
}
