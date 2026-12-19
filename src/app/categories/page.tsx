"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, LayoutGrid, Sparkles, Store } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState } from "@/components/states";
import { useApi } from "@/hooks/use-api";
import type { Category } from "@/lib/types";

function CategorySkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card">
      <div className="h-48 w-full animate-pulse bg-secondary" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-1/2 animate-pulse rounded bg-secondary" />
        <div className="h-3.5 w-full animate-pulse rounded bg-secondary" />
        <div className="h-3.5 w-3/4 animate-pulse rounded bg-secondary" />
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const { data: categories, loading, error, reload } = useApi<Category[]>(
    "/api/categories",
    [],
  );

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(36rem 22rem at 88% 0%, oklch(0.8 0.145 74 / 18%), transparent 60%), radial-gradient(28rem 20rem at 0% 100%, oklch(0.36 0.07 168 / 11%), transparent 60%)",
          }}
        />
        <div className="page-shell py-12 sm:py-16">
          <span className="eyebrow">
            <LayoutGrid className="size-3.5" /> Shop by category
          </span>
          <h1 className="display-title mt-3 max-w-3xl">Find your next treasure by category</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            From electronics and fashion to furniture and home appliances, explore
            curated collections of pre-owned goods from verified sellers across Bangladesh.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink
              href="/listings"
              className="h-11 rounded-full px-5 font-semibold"
            >
              <Store className="size-4" /> Browse all listings
            </ButtonLink>
            <ButtonLink
              href="/assistant"
              variant="outline"
              className="h-11 rounded-full border-primary/25 px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              <Sparkles className="size-4" /> Ask the AI Assistant
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="page-shell section-space">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <CategorySkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No categories yet"
            description="Categories will appear here once our admin team publishes them."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: (index % 3) * 0.06 }}
              >
                <Link
                  href={`/categories/${category.id}`}
                  className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-secondary">
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      imgClassName="transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.2_0.03_168/78%)] via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
                      {category.listingCount ?? 0} listing
                      {(category.listingCount ?? 0) === 1 ? "" : "s"}
                    </span>
                    <h2 className="absolute bottom-4 left-4 right-4 font-heading text-2xl font-semibold text-white">
                      {category.name}
                    </h2>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {category.description}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      Explore {category.name}
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
