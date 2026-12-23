"use client";

import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Heart,
  Package,
  PackageCheck,
  Settings,
  Star,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import {
  DistributionBars,
  Panel,
  StatCard,
} from "@/components/dashboard/ui";
import { RatingStars } from "@/components/rating-stars";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { formatDate, formatPrice } from "@/lib/api";
import type { Order, SellerApplication } from "@/lib/types";
import { useAuth } from "@/components/auth-provider";

interface UserStats {
  totals: {
    totalOrders: number;
    totalSpent: number;
    deliveredOrders: number;
    wishlistCount: number;
  };
  orderStatusDistribution: { status: string; count: number }[];
  recentOrders: Order[];
  recentReviews: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    listingId: string;
    listingTitle: string;
    listingImage: string | null;
    sellerName: string | null;
  }[];
}

export default function UserDashboardPage() {
  const { user } = useAuth();
  const isPlainUser = user?.role === "user";
  const {
    data: stats,
    loading,
    error,
    reload,
  } = useApi<UserStats | null>("/api/stats/user", null, true);
  const { data: application } = useApi<SellerApplication | null>(
    isPlainUser ? "/api/seller-applications/me" : null,
    null,
    true,
  );

  const firstName = user?.name?.split(" ")[0] || "there";
  const showSellerBanner =
    isPlainUser &&
    (application?.status === "pending" ||
      application?.status === "rejected" ||
      user?.sellerStatus === "pending" ||
      user?.sellerStatus === "rejected");
  const sellerPending =
    application?.status === "pending" || user?.sellerStatus === "pending";
  const sellerRejected =
    application?.status === "rejected" || user?.sellerStatus === "rejected";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Buyer dashboard"
        title={`Namaste, ${firstName}!`}
        description="Track your orders, wishlist and reviews all in one place."
        actions={
          <>
            <ButtonLink
              href="/listings"
              variant="outline"
              className="h-10 rounded-full px-5"
            >
              Browse listings
            </ButtonLink>
            <ButtonLink href="/dashboard/user/orders" className="h-10 rounded-full px-5">
              <Package className="size-4" /> My orders
            </ButtonLink>
          </>
        }
      />

      {showSellerBanner && (
        <div
          className={
            sellerRejected
              ? "flex flex-col gap-3 rounded-3xl border border-destructive/25 bg-destructive/5 p-5 sm:flex-row sm:items-center sm:justify-between"
              : "flex flex-col gap-3 rounded-3xl border border-brand-saffron/40 bg-brand-saffron/10 p-5 sm:flex-row sm:items-center sm:justify-between"
          }
        >
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
              {sellerPending ? <Clock className="size-4.5" /> : <Store className="size-4.5" />}
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                {sellerPending
                  ? "Your seller application is under review"
                  : "Your seller application was not approved"}
                <StatusBadge value={sellerPending ? "pending" : "rejected"} />
              </p>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                {sellerPending
                  ? "Our admin team will notify you once a decision is made. You can still shop and manage orders as usual."
                  : "Update your shop details and resubmit the application to be considered again."}
              </p>
            </div>
          </div>
          <ButtonLink
            href="/dashboard/user/become-seller"
            variant={sellerRejected ? "default" : "outline"}
            className="h-10 shrink-0 rounded-full px-5"
          >
            {sellerPending ? "View application" : "Review & resubmit"}
          </ButtonLink>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-2xl border border-border/80 bg-card"
              />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="h-80 animate-pulse rounded-3xl border border-border/80 bg-card" />
            <div className="h-80 animate-pulse rounded-3xl border border-border/80 bg-card" />
          </div>
        </div>
      ) : error || !stats ? (
        <ErrorState
          message={error ?? "We couldn't load your dashboard right now."}
          onRetry={reload}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Package}
              label="Total orders"
              value={stats.totals.totalOrders}
              hint="All orders placed with your account"
            />
            <StatCard
              icon={Wallet}
              label="Total spent"
              value={formatPrice(stats.totals.totalSpent)}
              hint="Paid orders only"
            />
            <StatCard
              icon={PackageCheck}
              label="Delivered"
              value={stats.totals.deliveredOrders}
              hint="Orders you've received"
            />
            <StatCard
              icon={Heart}
              label="Wishlist"
              value={stats.totals.wishlistCount}
              hint="Items saved for later"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="space-y-5">
              <Panel
                title="Recent orders"
                description="Your latest purchases and their live status."
                action={
                  <ButtonLink
                    href="/dashboard/user/orders"
                    variant="ghost"
                    size="sm"
                    className="rounded-full"
                  >
                    View all <ArrowRight className="size-3.5" />
                  </ButtonLink>
                }
              >
                {stats.recentOrders.length === 0 ? (
                  <EmptyState
                    icon={Package}
                    title="No orders yet"
                    description="When you buy a pre-loved find, it will show up here with delivery updates."
                    action={
                      <ButtonLink href="/listings" className="h-10 rounded-full px-5">
                        Start browsing
                      </ButtonLink>
                    }
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <ul className="divide-y divide-border/70">
                    {stats.recentOrders.map((order) => (
                      <li key={order.id}>
                        <Link
                          href={`/dashboard/user/orders/${order.id}`}
                          className="group flex items-center gap-3 py-3 transition-colors"
                        >
                          <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                            <SafeImage
                              src={order.listing?.image}
                              alt={order.listing?.title ?? order.listingTitle ?? "Order item"}
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold group-hover:text-primary">
                              {order.listing?.title ?? order.listingTitle ?? "Pre-owned item"}
                            </span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-2">
                              <StatusBadge value={order.status} />
                              <span className="text-xs text-muted-foreground">
                                {formatDate(order.createdAt)}
                              </span>
                            </span>
                          </span>
                          <span className="shrink-0 text-sm font-semibold text-primary">
                            {formatPrice(order.amount)}
                          </span>
                          <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>

              <Panel
                title="Recent reviews"
                description="Feedback you've shared with sellers."
                action={
                  <ButtonLink
                    href="/dashboard/user/reviews"
                    variant="ghost"
                    size="sm"
                    className="rounded-full"
                  >
                    All reviews <ArrowRight className="size-3.5" />
                  </ButtonLink>
                }
              >
                {stats.recentReviews.length === 0 ? (
                  <EmptyState
                    icon={Star}
                    title="No reviews yet"
                    description="Once an order is delivered, you can rate the seller and share your experience."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <ul className="space-y-3">
                    {stats.recentReviews.map((review) => (
                      <li
                        key={review.id}
                        className="rounded-2xl border border-border/70 bg-background/60 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <Link
                            href={`/listings/${review.listingId}`}
                            className="block h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-secondary"
                          >
                            <SafeImage
                              src={review.listingImage}
                              alt={review.listingTitle}
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/listings/${review.listingId}`}
                              className="line-clamp-1 text-sm font-semibold hover:text-primary"
                            >
                              {review.listingTitle}
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <RatingStars
                                rating={review.rating}
                                starClassName="size-3.5"
                              />
                              <span className="text-xs text-muted-foreground">
                                {formatDate(review.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          “{review.comment}”
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>

            <div className="space-y-5">
              <Panel title="Order status" description="A quick snapshot of your orders.">
                <DistributionBars
                  items={stats.orderStatusDistribution.map((item) => ({
                    label: item.status,
                    count: item.count,
                  }))}
                  emptyLabel="Place your first order to see status insights."
                />
              </Panel>

              <Panel title="Quick links">
                <ul className="space-y-1.5">
                  {[
                    {
                      href: "/dashboard/user/wishlist",
                      label: "Saved items",
                      icon: Heart,
                    },
                    {
                      href: "/dashboard/user/reviews",
                      label: "My reviews",
                      icon: Star,
                    },
                    ...(isPlainUser
                      ? [
                          {
                            href: "/dashboard/user/become-seller",
                            label: "Become a seller",
                            icon: Store,
                          },
                        ]
                      : []),
                    {
                      href: "/dashboard/user/profile",
                      label: "Profile settings",
                      icon: Settings,
                    },
                    {
                      href: "/assistant",
                      label: "Ask the AI assistant",
                      icon: Users,
                    },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        <item.icon className="size-4 text-primary" />
                        <span className="flex-1">{item.label}</span>
                        <ChevronRight className="size-4" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
