"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Camera,
  CreditCard,
  MapPin,
  PackageCheck,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserPlus,
} from "lucide-react";
import { SafeImage } from "@/components/safe-image";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { EmptyState, ErrorState } from "@/components/states";
import { ButtonLink } from "@/components/button-link";
import { useApi } from "@/hooks/use-api";
import type { Category, Listing, Pagination, Review } from "@/lib/types";

const HERO_IMAGES = {
  main: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  sofa: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
  bike: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80",
};

const FEATURED_CITIES = ["Kolkata", "Mumbai", "Bengaluru", "Jaipur", "Pune"];

const STEPS = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create your account",
    description:
      "Join as a buyer in seconds, or sign up to sell and get verified by our admin team.",
  },
  {
    icon: Camera,
    step: "02",
    title: "List or browse goods",
    description:
      "Sellers post honest listings with photos and prices; buyers explore moderated finds.",
  },
  {
    icon: CreditCard,
    step: "03",
    title: "Complete a secure payment",
    description:
      "Checkout with server-verified payments — every transaction is tracked and protected.",
  },
  {
    icon: PackageCheck,
    step: "04",
    title: "Receive & leave a review",
    description:
      "Confirm delivery and rate your seller so the whole community can shop with trust.",
  },
];

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    description:
      "Every seller is reviewed and approved by an admin before their first listing goes live.",
  },
  {
    icon: ShieldCheck,
    title: "Moderated Listings",
    description:
      "Listings are checked for accuracy and quality, so what you see is what you get.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description:
      "Server-verified checkout with unique transaction IDs and duplicate-payment protection.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    description:
      "Real ratings from buyers who actually received their order — no fake feedback.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    description:
      "Describe your budget and needs in plain language; get real listings from our catalogue.",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

interface FeaturedResponse {
  items: Listing[];
  pagination: Pagination;
}

const EMPTY_FEATURED: FeaturedResponse = {
  items: [],
  pagination: {
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

export default function HomePage() {
  const {
    data: featuredData,
    loading: featuredLoading,
    error: featuredError,
    reload: reloadFeatured,
  } = useApi<FeaturedResponse>(
    "/api/listings?featured=true&limit=8&sort=popular",
    EMPTY_FEATURED,
  );
  const featured = featuredData.items;
  const featuredPagination = featuredData.pagination;

  const { data: categories, loading: categoriesLoading } = useApi<Category[]>(
    "/api/categories",
    [],
  );
  const { data: testimonials } = useApi<Review[]>("/api/reviews/testimonials", []);

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(38rem 24rem at 85% 10%, oklch(0.8 0.145 74 / 22%), transparent 60%), radial-gradient(30rem 22rem at 5% 85%, oklch(0.36 0.07 168 / 12%), transparent 60%)",
          }}
        />
        <div className="page-shell grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-6"
          >
            <span className="eyebrow">
              <Sparkles className="size-3.5" /> India&apos;s community marketplace
            </span>
            <h1 className="font-heading text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-foreground sm:text-6xl lg:text-[4.1rem]">
              Give great things a{" "}
              <span className="relative whitespace-nowrap text-primary">
                second home
                <svg
                  aria-hidden
                  viewBox="0 0 300 14"
                  className="absolute -bottom-1.5 left-0 h-3 w-full text-brand-saffron"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 9.5C60 3 150 2.5 297 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bechedaw.com brings the warmth of a neighbourhood bazaar online — a
              trusted, searchable place to buy and sell pre-owned goods with verified
              sellers, moderated listings and secure payments.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink
                href="/become-seller"
                className="h-12 rounded-full bg-brand-saffron px-6 text-[0.95rem] font-semibold text-brand-ink shadow-[0_14px_30px_-14px_oklch(0.65_0.14_70/80%)] hover:bg-brand-saffron/90"
              >
                <Store className="size-4" /> Start Selling
              </ButtonLink>
              <ButtonLink
                href="/listings"
                variant="outline"
                className="h-12 rounded-full border-primary/25 bg-card px-6 text-[0.95rem] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Search className="size-4" /> Explore Listings
              </ButtonLink>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-primary" /> Admin-approved sellers
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" /> Moderated listings
              </span>
              <span className="flex items-center gap-2">
                <CreditCard className="size-4 text-primary" /> Secure checkout
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="relative grid grid-cols-5 grid-rows-6 gap-3 sm:gap-4" style={{ minHeight: "30rem" }}>
              <div className="col-span-3 row-span-4 overflow-hidden rounded-[1.75rem] border border-border/70 bg-secondary shadow-[0_24px_60px_-30px_oklch(0.3_0.06_168/60%)]">
                <SafeImage src={HERO_IMAGES.main} alt="Pre-owned smartphone" />
              </div>
              <div className="col-span-2 row-span-3 overflow-hidden rounded-[1.5rem] border border-border/70 bg-secondary shadow-[0_18px_40px_-24px_oklch(0.3_0.06_168/50%)]">
                <SafeImage src={HERO_IMAGES.sofa} alt="Pre-loved sofa" />
              </div>
              <div className="col-span-2 row-span-3 overflow-hidden rounded-[1.5rem] border border-border/70 bg-secondary shadow-[0_18px_40px_-24px_oklch(0.3_0.06_168/50%)]">
                <SafeImage src={HERO_IMAGES.bike} alt="Second-hand bicycle" />
              </div>
              <div className="col-span-3 row-span-2 flex flex-col justify-center rounded-[1.5rem] bg-primary p-5 text-primary-foreground shadow-[0_18px_40px_-24px_oklch(0.3_0.06_168/70%)] sm:p-6">
                <p className="font-heading text-3xl font-semibold text-brand-saffron sm:text-4xl">
                  ₹ Fair deals
                </p>
                <p className="mt-1 text-sm leading-relaxed text-primary-foreground/80">
                  Honest prices from real neighbours, with reviews you can trust.
                </p>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-2 top-6 hidden items-center gap-2.5 rounded-2xl border border-border/70 bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:flex"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">Verified seller</p>
                <p className="text-[11px] text-muted-foreground">Approved by admin</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-4 right-2 hidden items-center gap-2.5 rounded-2xl border border-border/70 bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:flex"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-brand-saffron/25 text-brand-ink">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">Payment protected</p>
                <p className="text-[11px] text-muted-foreground">Verified on our server</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- Featured listings ---------------- */}
      <section className="section-space bg-card/45">
        <div className="page-shell">
          <motion.div
            {...fadeUp}
            className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="space-y-2">
              <span className="eyebrow">Handpicked for you</span>
              <h2 className="display-title">Featured finds</h2>
              <p className="max-w-xl text-muted-foreground">
                Fresh, admin-approved pre-loved goods from verified sellers across India —
                from Kolkata and Mumbai to Bengaluru and beyond.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {FEATURED_CITIES.map((city) => (
                  <Link
                    key={city}
                    href={`/listings?location=${encodeURIComponent(city)}`}
                    className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <MapPin className="size-3.5" /> {city}
                  </Link>
                ))}
              </div>
            </div>
            <ButtonLink
              href="/listings"
              variant="outline"
              className="h-11 w-fit rounded-full border-primary/25 px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              View all listings <ArrowRight className="size-4" />
            </ButtonLink>
          </motion.div>

          <div className="mt-8">
            {featuredLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <ListingCardSkeleton key={index} />
                ))}
              </div>
            ) : featuredError ? (
              <ErrorState message={featuredError} onRetry={reloadFeatured} />
            ) : featured.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No featured listings yet"
                description="Our admin team is reviewing fresh listings. Check back soon or browse everything that's live."
                action={
                  <ButtonLink href="/listings" className="h-10 rounded-full px-5">
                    Browse Listings
                  </ButtonLink>
                }
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {featured.slice(0, 8).map((listing, index) => (
                    <motion.div
                      key={listing.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: (index % 4) * 0.05 }}
                      className="h-full"
                    >
                      <ListingCard listing={listing} />
                    </motion.div>
                  ))}
                </div>
                {featuredPagination && featuredPagination.total > 8 && (
                  <p className="mt-6 text-center text-sm text-muted-foreground">
                    Showing 8 of {featuredPagination.total} featured listings —{" "}
                    <Link href="/listings" className="font-semibold text-primary hover:underline">
                      see them all
                    </Link>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="section-space">
        <div className="page-shell">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Simple by design</span>
            <h2 className="display-title mt-3">How Bechedaw.com works</h2>
            <p className="mt-3 text-muted-foreground">
              Four calm steps from &ldquo;I don&apos;t need this anymore&rdquo; to
              &ldquo;it&apos;s found a new home&rdquo;.
            </p>
          </motion.div>

          <div className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div
              aria-hidden
              className="absolute left-[12.5%] right-[12.5%] top-10 hidden border-t-2 border-dashed border-primary/20 lg:block"
            />
            {STEPS.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="relative rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                    <step.icon className="size-5" />
                  </span>
                  <span className="font-heading text-3xl font-semibold text-primary/15">
                    {step.step}
                  </span>
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Popular categories ---------------- */}
      <section className="section-space bg-card/45">
        <div className="page-shell">
          <motion.div
            {...fadeUp}
            className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="space-y-2">
              <span className="eyebrow">Shop by category</span>
              <h2 className="display-title">Popular categories</h2>
              <p className="max-w-xl text-muted-foreground">
                From gadgets to furniture, find exactly what your home needs next.
              </p>
            </div>
            <ButtonLink
              href="/categories"
              variant="outline"
              className="h-11 w-fit rounded-full border-primary/25 px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              All categories <ArrowRight className="size-4" />
            </ButtonLink>
          </motion.div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categoriesLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-52 animate-pulse rounded-2xl border border-border/80 bg-card"
                  />
                ))
              : categories.slice(0, 6).map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                  >
                    <Link
                      href={`/categories/${category.id}`}
                      className="card-lift group relative block h-52 overflow-hidden rounded-2xl border border-border/80 bg-secondary"
                    >
                      <SafeImage
                        src={category.image}
                        alt={category.name}
                        imgClassName="transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.2_0.03_168/92%)] via-[oklch(0.2_0.03_168/35%)] to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                        <div>
                          <h3 className="font-heading text-xl font-semibold text-white">
                            {category.name}
                          </h3>
                          <p className="mt-1 text-xs text-white/75">
                            {category.listingCount ?? 0} listing
                            {(category.listingCount ?? 0) === 1 ? "" : "s"}
                          </p>
                        </div>
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-saffron text-brand-ink transition-transform duration-300 group-hover:rotate-45">
                          <ArrowRight className="size-4" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </div>
      </section>

      {/* ---------------- Why choose Bechedaw ---------------- */}
      <section className="section-space">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <motion.div {...fadeUp} className="space-y-4 lg:sticky lg:top-28">
            <span className="eyebrow">Built on trust</span>
            <h2 className="display-title">Why choose Bechedaw.com?</h2>
            <p className="text-muted-foreground">
              Social media buy-and-sell groups are chaotic and risky. Bechedaw replaces
              guesswork with structure — every seller, listing and transaction is
              accountable.
            </p>
            <div className="rounded-2xl border border-primary/15 bg-primary/5 p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Bot className="size-5" />
                </span>
                <div>
                  <p className="font-heading text-base font-semibold">Not sure what fits?</p>
                  <p className="text-xs text-muted-foreground">
                    Ask Bechedaw Assistant in plain language.
                  </p>
                </div>
              </div>
              <ButtonLink
                href="/assistant"
                className="mt-4 h-10 w-full rounded-full bg-primary font-semibold"
              >
                <Sparkles className="size-4" /> Try the AI Assistant
              </ButtonLink>
            </div>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2">
            {BENEFITS.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className={
                  "rounded-2xl border border-border/80 bg-card p-6 shadow-sm " +
                  (index === BENEFITS.length - 1 ? "sm:col-span-2" : "")
                }
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-saffron/25 text-brand-ink">
                  <benefit.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Testimonials ---------------- */}
      {testimonials.length > 0 && (
        <section className="section-space bg-card/45">
          <div className="page-shell">
            <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
              <span className="eyebrow">From the community</span>
              <h2 className="display-title mt-3">Neighbours who trusted the process</h2>
              <p className="mt-3 text-muted-foreground">
                Real reviews left by buyers after their orders were delivered.
              </p>
            </motion.div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 6).map((review, index) => (
                <motion.figure
                  key={review.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: (index % 3) * 0.07 }}
                  className="flex h-full flex-col gap-4 rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          className={
                            "size-4 " +
                            (starIndex < review.rating
                              ? "fill-brand-saffron text-brand-saffron"
                              : "text-border")
                          }
                        />
                      ))}
                    </div>
                    <Quote className="size-5 text-primary/20" />
                  </div>
                  <blockquote className="flex-1 text-sm leading-relaxed text-foreground/90">
                    &ldquo;{review.comment}&rdquo;
                  </blockquote>
                  <figcaption className="flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {review.reviewer?.name ?? "Verified buyer"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {review.listing?.title ?? "Bechedaw purchase"}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/8 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                      Delivered
                    </span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- CTA ---------------- */}
      <section className="pb-16 pt-4 sm:pb-24">
        <div className="page-shell">
          <motion.div
            {...fadeUp}
            className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground shadow-[0_30px_70px_-40px_oklch(0.3_0.06_168/90%)] sm:px-12 sm:py-16"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-brand-saffron/25 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-[oklch(0.6_0.1_200/25%)] blur-3xl"
            />
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-saffron">
                  <Store className="size-3.5" /> Declutter & earn
                </span>
                <h2 className="font-heading text-3xl font-semibold leading-tight sm:text-4xl">
                  Got something gathering dust? Turn it into someone&apos;s favourite
                  find.
                </h2>
                <p className="text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                  Apply to become a verified seller, list your items in minutes, and
                  reach buyers across India.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href="/become-seller"
                  className="h-12 rounded-full bg-brand-saffron px-6 font-semibold text-brand-ink hover:bg-brand-saffron/90"
                >
                  Start Selling <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink
                  href="/register"
                  variant="outline"
                  className="h-12 rounded-full border-white/25 bg-transparent px-6 font-semibold text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                >
                  Create Account
                </ButtonLink>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
