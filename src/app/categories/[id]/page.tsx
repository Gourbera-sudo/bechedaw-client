"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronRight, PackageOpen } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState } from "@/components/states";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApi } from "@/hooks/use-api";
import type { Category, Listing, Pagination as PaginationMeta } from "@/lib/types";

interface ListingsResponse {
  items: Listing[];
  pagination: PaginationMeta;
}

const EMPTY_LISTINGS: ListingsResponse = {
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

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
];

function CategoryDetailSkeleton() {
  return (
    <div className="page-shell section-space">
      <div className="h-56 w-full animate-pulse rounded-3xl bg-secondary" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

function CategoryDetailView() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const searchParams = useSearchParams();

  const sortParam = searchParams.get("sort");
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as string)
    : "newest";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const {
    data: category,
    loading: categoryLoading,
    error: categoryError,
    reload: reloadCategory,
  } = useApi<Category | null>(id ? `/api/categories/${id}` : null, null);

  const query = new URLSearchParams({
    category: id,
    sort,
    page: String(page),
    limit: "9",
  });
  const {
    data: listingsData,
    loading: listingsLoading,
    error: listingsError,
    reload: reloadListings,
  } = useApi<ListingsResponse>(id ? `/api/listings?${query.toString()}` : null, EMPTY_LISTINGS);

  const pushParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    router.push(qs ? `/categories/${id}?${qs}` : `/categories/${id}`, { scroll: false });
  };

  const changeSort = (value: string) => {
    pushParams({ sort: value === "newest" ? null : value, page: null });
  };

  const changePage = (nextPage: number) => {
    pushParams({ page: nextPage <= 1 ? null : String(nextPage) });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (categoryLoading) return <CategoryDetailSkeleton />;

  if (categoryError || !category) {
    return (
      <div className="page-shell py-16">
        <ErrorState message={categoryError ?? "This category could not be found."} onRetry={reloadCategory} />
        <div className="mt-6 flex justify-center">
          <ButtonLink href="/categories" variant="outline" className="h-11 rounded-full px-5">
            <ArrowLeft className="size-4" /> All categories
          </ButtonLink>
        </div>
      </div>
    );
  }

  const { items, pagination } = listingsData;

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
          <Link href="/categories" className="hover:text-primary">
            Categories
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground">{category.name}</span>
        </nav>
      </div>

      <section className="page-shell py-6 sm:py-8">
        <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-secondary">
          <div className="absolute inset-0">
            <SafeImage src={category.image} alt={category.name} />
            <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.2_0.03_168/94%)] via-[oklch(0.2_0.03_168/78%)] to-[oklch(0.2_0.03_168/35%)]" />
          </div>
          <div className="relative flex min-h-[15rem] flex-col justify-end gap-3 px-6 py-8 sm:min-h-[17rem] sm:px-10 sm:py-10">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-saffron backdrop-blur">
              <PackageOpen className="size-3.5" /> {category.listingCount ?? 0} listing
              {(category.listingCount ?? 0) === 1 ? "" : "s"}
            </span>
            <h1 className="max-w-2xl font-heading text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              {category.name}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              {category.description}
            </p>
          </div>
        </div>
      </section>

      <section className="page-shell pb-16 sm:pb-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-tight">
              Pre-loved {category.name.toLowerCase()}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {listingsLoading
                ? "Loading listings…"
                : `${pagination.total} listing${pagination.total === 1 ? "" : "s"} available now`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              items={SORT_OPTIONS}
              value={sort}
              onValueChange={(value) => changeSort(String(value ?? "newest"))}
            >
              <SelectTrigger
                aria-label="Sort listings"
                className="h-11 w-full min-w-44 rounded-full bg-card px-4 sm:w-52"
              >
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ButtonLink
              href={`/listings?category=${category.id}`}
              variant="outline"
              className="hidden h-11 rounded-full border-primary/25 px-4 font-semibold text-primary hover:bg-primary hover:text-primary-foreground sm:inline-flex"
            >
              Advanced filters
            </ButtonLink>
          </div>
        </div>

        <div className="mt-6">
          {listingsLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>
          ) : listingsError ? (
            <ErrorState message={listingsError} onRetry={reloadListings} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title={`No ${category.name.toLowerCase()} listings yet`}
              description="Be the first to list something in this category, or explore other categories in the meantime."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <ButtonLink href="/become-seller" className="h-10 rounded-full px-5">
                    Start selling
                  </ButtonLink>
                  <ButtonLink href="/categories" variant="outline" className="h-10 rounded-full px-5">
                    Other categories
                  </ButtonLink>
                </div>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={changePage}
                className="mt-10"
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default function CategoryDetailPage() {
  return (
    <Suspense fallback={<CategoryDetailSkeleton />}>
      <CategoryDetailView />
    </Suspense>
  );
}
