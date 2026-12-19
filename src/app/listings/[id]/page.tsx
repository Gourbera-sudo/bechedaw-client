"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  Eye,
  Heart,
  MapPin,
  MessageSquareQuote,
  PackageCheck,
  ShieldCheck,
  Share2,
  ShoppingBag,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { RatingStars } from "@/components/rating-stars";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState, ErrorState } from "@/components/states";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatPrice } from "@/lib/api";
import type { Listing, Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ListingReview {
  id?: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: { name?: string; profileImage?: string | null } | null;
}

interface ListingDetail extends Listing {
  reviews: ListingReview[];
}

interface RelatedResponse {
  items: Listing[];
  pagination: Pagination;
}

const EMPTY_RELATED: RelatedResponse = {
  items: [],
  pagination: {
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

function DetailSkeleton() {
  return (
    <div className="page-shell py-8 sm:py-10">
      <div className="h-4 w-64 animate-pulse rounded bg-secondary" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-3">
          <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-secondary" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-20 w-24 animate-pulse rounded-xl bg-secondary" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-6 w-28 animate-pulse rounded-full bg-secondary" />
          <div className="h-10 w-4/5 animate-pulse rounded-lg bg-secondary" />
          <div className="h-9 w-40 animate-pulse rounded-lg bg-secondary" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-secondary" />
          <div className="h-14 w-full animate-pulse rounded-full bg-secondary" />
        </div>
      </div>
    </div>
  );
}

function ListingDetailView() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id ?? "";
  const { user, isAuthenticated, refresh } = useAuth();

  const API_PLACEHOLDER = null;
  const {
    data: listing,
    loading,
    error,
    reload,
  } = useApi<ListingDetail | null>(
    id ? `/api/listings/${id}` : API_PLACEHOLDER,
    null,
  );

  const [activeImage, setActiveImage] = useState(0);
  const [wishOverride, setWishOverride] = useState<boolean | null>(null);
  const [wishBusy, setWishBusy] = useState(false);

  const relatedPath =
    listing && listing.categoryId
      ? `/api/listings?category=${listing.categoryId}&limit=5&sort=popular`
      : null;
  const { data: related, loading: relatedLoading } = useApi<RelatedResponse>(
    relatedPath,
    EMPTY_RELATED,
  );

  if (loading) return <DetailSkeleton />;

  if (error || !listing) {
    return (
      <div className="page-shell py-16">
        <ErrorState
          message={
            error ??
            "We couldn't find that listing. It may have been sold, removed, or is awaiting approval."
          }
          onRetry={reload}
        />
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/listings" variant="outline" className="h-11 rounded-full px-5">
            <ArrowLeft className="size-4" /> Back to listings
          </ButtonLink>
        </div>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : [];
  const safeIndex = Math.min(activeImage, Math.max(0, images.length - 1));
  const currentImage = images[safeIndex];

  const seller = listing.seller;
  const sellerName = seller?.businessName || seller?.name || "Bechedaw Seller";
  const sellerRating = listing.sellerRating ?? seller?.rating ?? 0;
  const sellerReviewCount = listing.sellerReviewCount ?? seller?.reviewCount ?? 0;
  const isOwner = user?.id === listing.sellerId;
  const isAvailable = listing.status === "approved";
  const wishlistIds = user?.wishlist ?? [];
  const saved = wishOverride ?? wishlistIds.some((item) => String(item) === listing.id);
  const reviews = listing.reviews ?? [];
  const similar = related.items.filter((item) => item.id !== listing.id).slice(0, 4);

  const toggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.info("Log in to save listings to your wishlist");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    setWishBusy(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string; data: { saved: boolean } }>(
        `/api/users/me/wishlist/${listing.id}`,
        { method: "POST", auth: true },
      );
      setWishOverride(res.data.saved);
      toast.success(res.data.saved ? "Saved to your wishlist" : "Removed from your wishlist");
      await refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setWishBusy(false);
    }
  };

  const shareListing = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Listing link copied to clipboard");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  return (
    <>
      <div className="page-shell pt-6 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground sm:text-sm"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/listings" className="hover:text-primary">
            Listings
          </Link>
          {listing.category && (
            <>
              <ChevronRight className="size-3.5" />
              <Link
                href={`/listings?category=${listing.category.id}`}
                className="hover:text-primary"
              >
                {listing.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="size-3.5" />
          <span className="max-w-[14rem] truncate text-foreground sm:max-w-xs">
            {listing.title}
          </span>
        </nav>
      </div>

      <section className="page-shell py-6 sm:py-8">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/80 bg-secondary shadow-[0_24px_60px_-36px_oklch(0.3_0.06_168/55%)]">
              <SafeImage src={currentImage} alt={listing.title} />
              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <StatusBadge
                  value={listing.condition}
                  withDot={false}
                  className="bg-card/95 shadow-sm backdrop-blur"
                />
                {listing.isFeatured && (
                  <span className="rounded-full bg-brand-saffron px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-ink shadow-sm">
                    Featured
                  </span>
                )}
                {!isAvailable && <StatusBadge value={listing.status} />}
              </div>
              {images.length > 1 && (
                <span className="absolute bottom-4 right-4 rounded-full bg-[oklch(0.2_0.03_168/75%)] px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  {safeIndex + 1} / {images.length}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image.slice(0, 24)}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={index === safeIndex}
                    className={cn(
                      "relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-secondary transition-all",
                      index === safeIndex
                        ? "border-primary shadow-md"
                        : "border-transparent opacity-75 hover:opacity-100",
                    )}
                  >
                    <SafeImage src={image} alt={`${listing.title} preview ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}

            {/* Trust strip */}
            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "Verified payment", text: "Checked on our server" },
                { icon: BadgeCheck, title: "Moderated listing", text: "Reviewed by our team" },
                { icon: PackageCheck, title: "Tracked order", text: "From checkout to delivery" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-2.5 rounded-2xl border border-border/80 bg-card p-3.5"
                >
                  <item.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs font-semibold text-foreground">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {listing.category && (
                  <Link
                    href={`/listings?category=${listing.category.id}`}
                    className="rounded-full bg-primary/8 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {listing.category.name}
                  </Link>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" /> {listing.location}
                </span>
              </div>
              <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                {listing.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="size-3.5" /> {listing.views} views
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" /> Listed {formatDate(listing.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-primary/15 bg-primary/5 px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Asking price
                </p>
                <p className="font-heading text-4xl font-semibold tracking-tight text-primary">
                  {formatPrice(listing.price)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground ring-1 ring-border">
                <StatusBadge value={listing.condition} withDot={false} />
                Condition
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-heading text-lg font-semibold">Description</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {listing.description}
              </p>
            </div>

            {isOwner ? (
              <div className="rounded-2xl border border-border/80 bg-card p-4">
                <p className="text-sm font-medium text-foreground">
                  This is your own listing — you can&apos;t buy it.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Manage pricing, photos and availability from your seller dashboard.
                </p>
                <ButtonLink
                  href={`/dashboard/seller/listings/${listing.id}/edit`}
                  variant="outline"
                  className="mt-3 h-10 rounded-full px-4"
                >
                  Edit listing
                </ButtonLink>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 sm:flex-row">
                {isAvailable ? (
                  <ButtonLink
                    href={`/checkout/${listing.id}`}
                    className="h-13 flex-1 rounded-full bg-brand-saffron px-6 text-base font-semibold text-brand-ink shadow-[0_14px_30px_-14px_oklch(0.65_0.14_70/80%)] hover:bg-brand-saffron/90"
                  >
                    <ShoppingBag className="size-[1.1rem]" /> Buy Now
                  </ButtonLink>
                ) : (
                  <Button
                    disabled
                    className="h-13 flex-1 rounded-full px-6 text-base font-semibold"
                  >
                    {listing.status === "sold" ? "Sold" : "Not available right now"}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void toggleWishlist()}
                  disabled={wishBusy}
                  aria-pressed={saved}
                  className={cn(
                    "h-13 rounded-full border-primary/25 px-5 font-semibold",
                    saved && "border-rose-500/40 bg-rose-500/8 text-rose-600 hover:text-rose-600",
                  )}
                >
                  <Heart className={cn("size-4", saved && "fill-current")} />
                  {saved ? "Saved" : "Wishlist"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Share listing"
                  onClick={() => void shareListing()}
                  className="size-13 shrink-0 rounded-full border-primary/25"
                >
                  <Share2 className="size-4" />
                </Button>
              </div>
            )}

            {!isAvailable && !isOwner && (
              <p className="rounded-xl bg-secondary px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                {listing.status === "sold"
                  ? "This item has already found a new home. Browse similar listings below."
                  : "This listing isn't publicly available right now."}
              </p>
            )}

            {/* Seller card */}
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar
                    name={sellerName}
                    src={seller?.profileImage}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-heading text-base font-semibold">
                      {sellerName}
                      <BadgeCheck className="size-4 shrink-0 text-primary" />
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {seller?.businessName && seller.name !== seller.businessName
                        ? `Run by ${seller.name}`
                        : seller?.address || "Community seller"}
                    </p>
                  </div>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
                  <Store className="size-5" />
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <div className="flex items-center gap-2">
                  <RatingStars rating={sellerRating} />
                  <span className="text-sm font-semibold">
                    {sellerRating > 0 ? sellerRating.toFixed(1) : "New seller"}
                  </span>
                  {sellerReviewCount > 0 && (
                    <span className="text-xs text-muted-foreground">
                      ({sellerReviewCount} review{sellerReviewCount === 1 ? "" : "s"})
                    </span>
                  )}
                </div>
                {seller?.address && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" /> {seller.address}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seller reviews */}
      <section className="border-y border-border/70 bg-card/45">
        <div className="page-shell py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="eyebrow">
                <MessageSquareQuote className="size-3.5" /> Community feedback
              </span>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Reviews for {sellerName}
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3">
              <span className="font-heading text-3xl font-semibold text-primary">
                {sellerRating > 0 ? sellerRating.toFixed(1) : "—"}
              </span>
              <div>
                <RatingStars rating={sellerRating} />
                <p className="text-[11px] text-muted-foreground">
                  {sellerReviewCount} verified review{sellerReviewCount === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>

          {reviews.length === 0 ? (
            <EmptyState
              icon={MessageSquareQuote}
              title="No reviews yet"
              description="This seller hasn't received any reviews. Be the first to buy and share your experience."
              className="mt-8 bg-card"
            />
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {reviews.map((review, index) => (
                <figure
                  key={review.id ?? index}
                  className="flex h-full flex-col gap-3 rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        name={review.reviewer?.name ?? "Verified buyer"}
                        src={review.reviewer?.profileImage}
                        size="sm"
                      />
                      <div>
                        <p className="text-sm font-semibold">
                          {review.reviewer?.name ?? "Verified buyer"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} />
                  </div>
                  <blockquote className="text-sm leading-relaxed text-muted-foreground">
                    &ldquo;{review.comment}&rdquo;
                  </blockquote>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Similar listings */}
      <section className="page-shell section-space">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="eyebrow">You might also like</span>
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Similar finds in {listing.category?.name ?? "the marketplace"}
            </h2>
          </div>
          <ButtonLink
            href={`/listings?category=${listing.categoryId}`}
            variant="outline"
            className="h-10 rounded-full border-primary/25 px-4 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            View category
          </ButtonLink>
        </div>

        <div className="mt-6">
          {relatedLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>
          ) : similar.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No similar listings right now"
              description="Check back soon — new pre-loved goods are approved every day."
              action={
                <ButtonLink href="/listings" className="h-10 rounded-full px-5">
                  Browse all listings
                </ButtonLink>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ListingDetailView />
    </Suspense>
  );
}
