"use client";

import {
  Suspense,
  useState,
  type FormEvent,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Filter,
  MapPin,
  Search,
  SlidersHorizontal,
  Store,
  Tag,
  X,
} from "lucide-react";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { Pagination } from "@/components/pagination";
import { EmptyState, ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useApi } from "@/hooks/use-api";
import { formatPrice } from "@/lib/api";
import type { Category, Listing, ListingCondition, Pagination as PaginationMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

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

const PAGE_SIZE = 9;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
  { value: "oldest", label: "Oldest first" },
];

const CONDITIONS: { value: ListingCondition; label: string }[] = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

interface DraftFilters {
  q: string;
  category: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  location: string;
}

function FilterForm({
  categories,
  initial,
  onApply,
  onReset,
}: {
  categories: Category[];
  initial: DraftFilters;
  onApply: (draft: DraftFilters) => void;
  onReset: () => void;
}) {
  const [draft, setDraft] = useState<DraftFilters>(initial);

  const set = <K extends keyof DraftFilters>(key: K, value: DraftFilters[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onApply(draft);
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="filter-q" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Keyword
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="filter-q"
            value={draft.q}
            onChange={(event) => set("q", event.target.value)}
            placeholder="iPhone, sofa, bicycle…"
            className="h-11 rounded-xl bg-card pl-9"
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Category
        </p>
        <div className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
          <button
            type="button"
            onClick={() => set("category", "")}
            className={cn(
              "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors",
              !draft.category
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <span>All categories</span>
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => set("category", category.id)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors",
                draft.category === category.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <span className="truncate">{category.name}</span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  draft.category === category.id
                    ? "bg-white/15 text-primary-foreground"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                {category.listingCount ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Condition
        </p>
        <div className="grid grid-cols-2 gap-2">
          {CONDITIONS.map((condition) => (
            <button
              key={condition.value}
              type="button"
              onClick={() =>
                set("condition", draft.condition === condition.value ? "" : condition.value)
              }
              className={cn(
                "rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                draft.condition === condition.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {condition.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Price range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="filter-min" className="text-xs text-muted-foreground">
              Min
            </Label>
            <Input
              id="filter-min"
              type="number"
              min={0}
              inputMode="numeric"
              value={draft.minPrice}
              onChange={(event) => set("minPrice", event.target.value)}
              placeholder="0"
              className="h-10 rounded-xl bg-card"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="filter-max" className="text-xs text-muted-foreground">
              Max
            </Label>
            <Input
              id="filter-max"
              type="number"
              min={0}
              inputMode="numeric"
              value={draft.maxPrice}
              onChange={(event) => set("maxPrice", event.target.value)}
              placeholder="Any"
              className="h-10 rounded-xl bg-card"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="filter-location" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Location
        </Label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="filter-location"
            value={draft.location}
            onChange={(event) => set("location", event.target.value)}
            placeholder="Kolkata, Mumbai…"
            className="h-11 rounded-xl bg-card pl-9"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button type="submit" className="h-11 flex-1 rounded-full font-semibold">
          <Filter className="size-4" /> Apply filters
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11 rounded-full px-4"
          onClick={onReset}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}

function SearchBar({
  initialQuery,
  onSubmit,
}: {
  initialQuery: string;
  onSubmit: (query: string) => void;
}) {
  const [value, setValue] = useState(initialQuery);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(value.trim());
  };

  return (
    <form onSubmit={submit} className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Search pre-loved goods by name or description…"
          aria-label="Search listings"
          className="h-12 rounded-full border-border/80 bg-card pl-11 pr-4 text-[15px] shadow-sm"
        />
      </div>
      <Button type="submit" className="h-12 rounded-full px-6 font-semibold">
        <Search className="size-4" /> Search
      </Button>
    </form>
  );
}

function ListingsSkeleton() {
  return (
    <div className="page-shell section-space">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-secondary" />
      <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-secondary" />
      <div className="mt-10 grid gap-8 lg:grid-cols-[17rem_1fr]">
        <div className="hidden h-[30rem] animate-pulse rounded-2xl border border-border/80 bg-card lg:block" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

function BrowseListings() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const condition = searchParams.get("condition") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const location = searchParams.get("location") ?? "";
  const sortParam = searchParams.get("sort");
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as string)
    : "newest";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const { data: categories } = useApi<Category[]>("/api/categories", []);

  const apiParams = new URLSearchParams();
  if (q) apiParams.set("q", q);
  if (category) apiParams.set("category", category);
  if (condition) apiParams.set("condition", condition);
  if (minPrice) apiParams.set("minPrice", minPrice);
  if (maxPrice) apiParams.set("maxPrice", maxPrice);
  if (location) apiParams.set("location", location);
  apiParams.set("sort", sort);
  apiParams.set("page", String(page));
  apiParams.set("limit", String(PAGE_SIZE));
  const apiPath = `/api/listings?${apiParams.toString()}`;

  const { data, loading, error, reload } = useApi<ListingsResponse>(
    apiPath,
    EMPTY_LISTINGS,
  );

  const draft: DraftFilters = { q, category, condition, minPrice, maxPrice, location };
  const filterKey = [q, category, condition, minPrice, maxPrice, location].join("|");

  const pushParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const applyFilters = (next: DraftFilters) => {
    pushParams((params) => {
      const entries: [string, string][] = [
        ["q", next.q.trim()],
        ["category", next.category],
        ["condition", next.condition],
        ["minPrice", next.minPrice.trim()],
        ["maxPrice", next.maxPrice.trim()],
        ["location", next.location.trim()],
      ];
      for (const [key, value] of entries) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      params.delete("page");
    });
    setSheetOpen(false);
  };

  const resetFilters = () => {
    pushParams((params) => {
      for (const key of ["q", "category", "condition", "minPrice", "maxPrice", "location", "page"]) {
        params.delete(key);
      }
    });
    setSheetOpen(false);
  };

  const removeFilter = (keys: string[]) => {
    pushParams((params) => {
      keys.forEach((key) => params.delete(key));
      params.delete("page");
    });
  };

  const changeSort = (value: string) => {
    pushParams((params) => {
      if (!value || value === "newest") params.delete("sort");
      else params.set("sort", value);
      params.delete("page");
    });
  };

  const changePage = (nextPage: number) => {
    pushParams((params) => {
      if (nextPage <= 1) params.delete("page");
      else params.set("page", String(nextPage));
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeCategory = categories.find((item) => item.id === category);
  const chips: { key: string; label: string; keys: string[] }[] = [];
  if (q) chips.push({ key: "q", label: `“${q}”`, keys: ["q"] });
  if (category) {
    chips.push({
      key: "category",
      label: activeCategory?.name ?? "Category",
      keys: ["category"],
    });
  }
  if (condition) {
    const label = CONDITIONS.find((item) => item.value === condition)?.label ?? condition;
    chips.push({ key: "condition", label: label, keys: ["condition"] });
  }
  if (minPrice || maxPrice) {
    const label =
      minPrice && maxPrice
        ? `${formatPrice(Number(minPrice))} – ${formatPrice(Number(maxPrice))}`
        : minPrice
          ? `From ${formatPrice(Number(minPrice))}`
          : `Up to ${formatPrice(Number(maxPrice))}`;
    chips.push({ key: "price", label, keys: ["minPrice", "maxPrice"] });
  }
  if (location) chips.push({ key: "location", label: `Near ${location}`, keys: ["location"] });

  const pagination = data.pagination;
  const total = pagination.total;
  const from = total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const to = Math.min(total, pagination.page * pagination.limit);
  const activeCount = chips.length;

  return (
    <>
      {/* Header band */}
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(34rem 20rem at 90% 0%, oklch(0.8 0.145 74 / 16%), transparent 60%), radial-gradient(26rem 18rem at 5% 100%, oklch(0.36 0.07 168 / 10%), transparent 60%)",
          }}
        />
        <div className="page-shell py-10 sm:py-12">
          <span className="eyebrow">
            <Store className="size-3.5" /> Explore the marketplace
          </span>
          <h1 className="display-title mt-3">Browse pre-loved finds</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every listing here has been approved by our moderation team. Filter by
            category, condition, price or neighbourhood to find your next favourite thing.
          </p>
          <SearchBar
            key={q}
            initialQuery={q}
            onSubmit={(value) => applyFilters({ ...draft, q: value })}
          />
        </div>
      </section>

      <div id="results-top" className="page-shell py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-primary" />
                <h2 className="font-heading text-lg font-semibold">Filters</h2>
              </div>
              <FilterForm
                key={filterKey}
                categories={categories}
                initial={draft}
                onApply={applyFilters}
                onReset={resetFilters}
              />
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-heading text-xl font-semibold tracking-tight">
                  {q ? `Results for “${q}”` : activeCategory ? activeCategory.name : "All listings"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {loading
                    ? "Loading listings…"
                    : total === 0
                      ? "No listings match your filters yet"
                      : `Showing ${from}–${to} of ${total} listing${total === 1 ? "" : "s"}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                  <SheetTrigger
                    render={
                      <Button
                        variant="outline"
                        className="h-11 rounded-full px-4 lg:hidden"
                      />
                    }
                  >
                    <Filter className="size-4" /> Filters
                    {activeCount > 0 && (
                      <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                        {activeCount}
                      </span>
                    )}
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[21rem] max-w-[90vw] overflow-y-auto p-0">
                    <SheetHeader className="border-b border-border/70 px-5 py-5">
                      <SheetTitle className="flex items-center gap-2 font-heading text-lg">
                        <SlidersHorizontal className="size-4 text-primary" /> Filter listings
                      </SheetTitle>
                    </SheetHeader>
                    <div className="px-5 py-5">
                      <FilterForm
                        key={filterKey}
                        categories={categories}
                        initial={draft}
                        onApply={applyFilters}
                        onReset={resetFilters}
                      />
                    </div>
                  </SheetContent>
                </Sheet>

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
              </div>
            </div>

            {activeCount > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => removeFilter(chip.keys)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    {chip.key === "category" ? (
                      <Tag className="size-3" />
                    ) : chip.key === "location" ? (
                      <MapPin className="size-3" />
                    ) : null}
                    {chip.label}
                    <X className="size-3.5" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            <div className="mt-6">
              {loading ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <ListingCardSkeleton key={index} />
                  ))}
                </div>
              ) : error ? (
                <ErrorState message={error} onRetry={reload} />
              ) : data.items.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="No listings found"
                  description="Try widening your price range, choosing a different category, or clearing a few filters."
                  action={
                    <Button className="h-10 rounded-full px-5" onClick={resetFilters}>
                      Clear all filters
                    </Button>
                  }
                />
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {data.items.map((listing) => (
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
          </div>
        </div>
      </div>
    </>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsSkeleton />}>
      <BrowseListings />
    </Suspense>
  );
}
