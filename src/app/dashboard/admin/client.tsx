"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  ClipboardList,
  Clock,
  PackageCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import {
  DistributionBars,
  MiniBarChart,
  Panel,
  StatCard,
} from "@/components/dashboard/ui";
import { ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { formatDate, formatPrice } from "@/lib/api";
import type { Order } from "@/lib/types";

interface AdminStats {
  totals: {
    users: number;
    sellers: number;
    pendingSellers: number;
    approvedSellers: number;
    rejectedSellers: number;
    totalAccounts: number;
    listings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    rejectedListings: number;
    orders: number;
    paidOrders: number;
    revenue: number;
    pendingApplications: number;
    approvedApplications: number;
    rejectedApplications: number;
  };
  listingStatusDistribution: { status: string; count: number }[];
  monthlyTrends: {
    month: string;
    label: string;
    listings: number;
    orders: number;
    revenue: number;
  }[];
  categoryDistribution: { id: string; name: string; count: number }[];
  applicationTrends: { month: string; label: string; count: number }[];
  applicationStatusDistribution: { status: string; count: number }[];
  recentOrders: Order[];
}

export default function AdminDashboardPage() {
  const { data: stats, loading, error, reload } = useApi<AdminStats | null>(
    "/api/stats/admin",
    null,
    true,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Marketplace overview"
        description="Monitor sales, approve sellers and listings, and keep the Bechedaw community safe."
        actions={
          <>
            <ButtonLink
              href="/dashboard/admin/listings"
              variant="outline"
              className="h-10 rounded-full px-5"
            >
              <ClipboardList className="size-4" /> Moderate listings
            </ButtonLink>
            <ButtonLink
              href="/dashboard/admin/seller-applications"
              className="h-10 rounded-full px-5"
            >
              <BadgeCheck className="size-4" /> Seller applications
            </ButtonLink>
          </>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-2xl border border-border/80 bg-card"
              />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="h-80 animate-pulse rounded-3xl border border-border/80 bg-card" />
            <div className="h-80 animate-pulse rounded-3xl border border-border/80 bg-card" />
          </div>
        </div>
      ) : error || !stats ? (
        <ErrorState
          message={error ?? "We couldn't load marketplace stats right now."}
          onRetry={reload}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Wallet}
              label="Total revenue"
              value={formatPrice(stats.totals.revenue)}
              hint={`${stats.totals.paidOrders} of ${stats.totals.orders} orders paid`}
            />
            <StatCard
              icon={ShoppingBag}
              label="Orders"
              value={stats.totals.orders}
              hint="Across all sellers"
            />
            <StatCard
              icon={ClipboardList}
              label="Listings"
              value={stats.totals.listings}
              hint={`${stats.totals.activeListings} live · ${stats.totals.pendingListings} pending · ${stats.totals.soldListings} sold`}
            />
            <StatCard
              icon={Users}
              label="Accounts"
              value={stats.totals.totalAccounts}
              hint={`${stats.totals.users} buyers · ${stats.totals.sellers} sellers`}
            />
            <StatCard
              icon={BadgeCheck}
              label="Seller applications"
              value={stats.totals.pendingApplications}
              hint={`Pending · ${stats.totals.approvedApplications} approved · ${stats.totals.rejectedApplications} rejected`}
            />
            <StatCard
              icon={Store}
              label="Approved sellers"
              value={stats.totals.approvedSellers}
              hint={`${stats.totals.pendingSellers} pending · ${stats.totals.rejectedSellers} rejected`}
            />
            <StatCard
              icon={Clock}
              label="Pending listings"
              value={stats.totals.pendingListings}
              hint={`${stats.totals.rejectedListings} rejected by moderators`}
            />
            <StatCard
              icon={PackageCheck}
              label="Sold listings"
              value={stats.totals.soldListings}
              hint="Marked sold after payment"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            <div className="space-y-5">
              <Panel
                title="Monthly trends — last 6 months"
                description="New listings, orders and paid revenue by month."
              >
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[26rem] text-sm">
                    <thead>
                      <tr className="border-b border-border/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="pb-2 font-medium">Month</th>
                        <th className="pb-2 text-right font-medium">Listings</th>
                        <th className="pb-2 text-right font-medium">Orders</th>
                        <th className="pb-2 text-right font-medium">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {stats.monthlyTrends.map((month) => (
                        <tr key={month.month}>
                          <td className="py-2.5 font-medium">{month.label}</td>
                          <td className="py-2.5 text-right tabular-nums">
                            {month.listings}
                          </td>
                          <td className="py-2.5 text-right tabular-nums">
                            {month.orders}
                          </td>
                          <td className="py-2.5 text-right font-semibold tabular-nums text-primary">
                            {formatPrice(month.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>

              <Panel
                title="Recent orders"
                description="The latest purchases across the marketplace."
                action={
                  <ButtonLink
                    href="/dashboard/admin/orders"
                    variant="ghost"
                    size="sm"
                    className="rounded-full"
                  >
                    Manage orders <ArrowRight className="size-3.5" />
                  </ButtonLink>
                }
              >
                {stats.recentOrders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No orders have been placed yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/70">
                    {stats.recentOrders.map((order) => (
                      <li
                        key={order.id}
                        className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">
                            {order.listing?.title ?? order.listingTitle ?? "Pre-owned item"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {order.buyer?.name ?? "Buyer"} →{" "}
                            {order.seller?.businessName || order.seller?.name || "Seller"}{" "}
                            · {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <StatusBadge value={order.status} />
                        <p className="w-20 shrink-0 text-right text-sm font-semibold text-primary">
                          {formatPrice(order.amount)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>

            <div className="space-y-5">
              <Panel
                title="Needs attention"
                description="Queues waiting on an admin decision."
              >
                <ul className="space-y-2">
                  {[
                    {
                      href: "/dashboard/admin/seller-applications",
                      label: "Seller applications to review",
                      count: stats.totals.pendingApplications,
                      icon: BadgeCheck,
                    },
                    {
                      href: "/dashboard/admin/listings",
                      label: "Listings awaiting approval",
                      count: stats.totals.pendingListings,
                      icon: ClipboardList,
                    },
                    {
                      href: "/dashboard/admin/sellers",
                      label: "Seller accounts pending",
                      count: stats.totals.pendingSellers,
                      icon: Store,
                    },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/60 px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-secondary/60"
                      >
                        <span
                          className={
                            item.count > 0
                              ? "flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-saffron/25 text-brand-ink"
                              : "flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground"
                          }
                        >
                          <item.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1 text-sm font-medium">
                          {item.label}
                        </span>
                        <span
                          className={
                            item.count > 0
                              ? "rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold tabular-nums text-primary-foreground"
                              : "rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground"
                          }
                        >
                          {item.count}
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
                {stats.totals.pendingApplications === 0 &&
                  stats.totals.pendingListings === 0 &&
                  stats.totals.pendingSellers === 0 && (
                    <p className="mt-3 rounded-xl bg-emerald-600/8 px-3 py-2 text-xs font-medium text-emerald-800">
                      All caught up — nothing is waiting for review right now.
                    </p>
                  )}
              </Panel>

              <Panel
                title="Listings by category"
                description="Where marketplace supply is concentrated."
              >
                <DistributionBars
                  items={stats.categoryDistribution.map((category) => ({
                    label: category.name,
                    count: category.count,
                  }))}
                  emptyLabel="No listings have been created yet."
                />
              </Panel>

              <Panel
                title="Seller applications"
                description="Application pipeline and six-month trend."
              >
                <DistributionBars
                  items={stats.applicationStatusDistribution.map((item) => ({
                    label: item.status,
                    count: item.count,
                  }))}
                  emptyLabel="No seller applications yet."
                />
                <div className="mt-5 border-t border-border/70 pt-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Applications per month
                  </p>
                  <MiniBarChart
                    items={stats.applicationTrends.map((item) => ({
                      label: item.label,
                      value: item.count,
                    }))}
                  />
                </div>
              </Panel>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
