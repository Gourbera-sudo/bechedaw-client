"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  ClipboardList,
  Eye,
  PackageCheck,
  PlusCircle,
  Settings,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { SellerGate, useSellerAccess } from "@/components/dashboard/seller-guard";
import {
  DistributionBars,
  MiniBarChart,
  Panel,
  StatCard,
} from "@/components/dashboard/ui";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { formatDate, formatPrice } from "@/lib/api";
import type { Order } from "@/lib/types";

interface SellerStats {
  totals: {
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    rejectedListings: number;
    totalViews: number;
    ordersReceived: number;
    revenue: number;
    pendingShipments: number;
    deliveredOrders: number;
    paidOrders: number;
  };
  listingStatusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; label: string; orders: number; revenue: number }[];
  recentOrders: Order[];
}

const QUICK_ACTIONS = [
  {
    href: "/dashboard/seller/listings/create",
    label: "Create a listing",
    hint: "Submit a new item for approval",
    icon: PlusCircle,
  },
  {
    href: "/dashboard/seller/listings",
    label: "Manage listings",
    hint: "Edit, track and remove items",
    icon: ClipboardList,
  },
  {
    href: "/dashboard/seller/orders",
    label: "Sales & orders",
    hint: "Ship paid orders to buyers",
    icon: ShoppingBag,
  },
  {
    href: "/dashboard/seller/profile",
    label: "Shop profile",
    hint: "Update your business details",
    icon: Settings,
  },
];

export default function SellerDashboardPage() {
  const { user, approved } = useSellerAccess();
  const {
    data: stats,
    loading,
    error,
    reload,
  } = useApi<SellerStats | null>(
    approved ? "/api/stats/seller" : null,
    null,
    true,
  );

  const shopName = user?.businessName || user?.name || "Seller";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title={`Welcome back, ${shopName}`}
        description="Here's how your shop is doing — revenue, listings and orders that need your attention."
        actions={
          <>
            <ButtonLink
              href="/dashboard/seller/orders"
              variant="outline"
              className="h-10 rounded-full px-5"
            >
              <ShoppingBag className="size-4" /> Orders
            </ButtonLink>
            <ButtonLink
              href="/dashboard/seller/listings/create"
              className="h-10 rounded-full px-5"
            >
              <PlusCircle className="size-4" /> Create listing
            </ButtonLink>
          </>
        }
      />

      <SellerGate user={user} approved={approved}>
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
            message={error ?? "We couldn't load your seller stats right now."}
            onRetry={reload}
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                icon={Wallet}
                label="Revenue"
                value={formatPrice(stats.totals.revenue)}
                hint={`${stats.totals.paidOrders} paid orders`}
              />
              <StatCard
                icon={ShoppingBag}
                label="Orders received"
                value={stats.totals.ordersReceived}
                hint={`${stats.totals.deliveredOrders} delivered`}
              />
              <StatCard
                icon={Truck}
                label="Awaiting shipment"
                value={stats.totals.pendingShipments}
                hint="Paid & confirmed orders to ship"
              />
              <StatCard
                icon={PackageCheck}
                label="Active listings"
                value={stats.totals.activeListings}
                hint={`${stats.totals.pendingListings} pending approval`}
              />
              <StatCard
                icon={ClipboardList}
                label="Total listings"
                value={stats.totals.totalListings}
                hint={`${stats.totals.rejectedListings} rejected · ${stats.totals.soldListings} sold`}
              />
              <StatCard
                icon={Eye}
                label="Listing views"
                value={stats.totals.totalViews.toLocaleString("en-IN")}
                hint="Across all your listings"
              />
              <StatCard
                icon={BadgeCheck}
                label="Delivered orders"
                value={stats.totals.deliveredOrders}
                hint="Successfully completed"
              />
              <StatCard
                icon={PackageCheck}
                label="Sold listings"
                value={stats.totals.soldListings}
                hint="Items marked as sold"
              />
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <div className="space-y-5">
                <Panel
                  title="Recent orders"
                  description="The latest purchases from your shop."
                  action={
                    <ButtonLink
                      href="/dashboard/seller/orders"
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
                      icon={ShoppingBag}
                      title="No orders yet"
                      description="Once a buyer pays for one of your listings, it will appear here so you can ship it."
                      action={
                        <ButtonLink
                          href="/dashboard/seller/listings/create"
                          className="h-10 rounded-full px-5"
                        >
                          Create a listing
                        </ButtonLink>
                      }
                      className="border-0 bg-transparent py-8"
                    />
                  ) : (
                    <ul className="divide-y divide-border/70">
                      {stats.recentOrders.map((order) => (
                        <li key={order.id}>
                          <Link
                            href={`/dashboard/seller/orders/${order.id}`}
                            className="group flex items-center gap-3 py-3"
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
                              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                <StatusBadge value={order.status} />
                                <span>Buyer: {order.buyer?.name ?? "Bechedaw buyer"}</span>
                                <span>{formatDate(order.createdAt)}</span>
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-semibold text-primary">
                              {formatPrice(order.amount)}
                            </span>
                            <ChevronRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>

                <Panel
                  title="Revenue — last 6 months"
                  description="Paid order value per month, in ₹."
                >
                  <MiniBarChart
                    items={stats.monthlyRevenue.map((month) => ({
                      label: month.label,
                      value: month.revenue,
                    }))}
                    formatValue={(value) => formatPrice(value)}
                  />
                  <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs text-muted-foreground">
                    <span>Orders in the last 6 months</span>
                    <span className="font-semibold text-foreground">
                      {stats.monthlyRevenue.reduce((sum, m) => sum + m.orders, 0)}
                    </span>
                  </div>
                </Panel>
              </div>

              <div className="space-y-5">
                <Panel
                  title="Listing status"
                  description="Where your listings stand right now."
                >
                  <DistributionBars
                    items={stats.listingStatusDistribution.map((item) => ({
                      label: item.status,
                      count: item.count,
                    }))}
                    emptyLabel="Create your first listing to get started."
                  />
                </Panel>

                <Panel title="Quick actions">
                  <ul className="space-y-1.5">
                    {QUICK_ACTIONS.map((action) => (
                      <li key={action.href}>
                        <Link
                          href={action.href}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-secondary"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary">
                            <action.icon className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold">
                              {action.label}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {action.hint}
                            </span>
                          </span>
                          <ChevronRight className="size-4 text-muted-foreground" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Panel>
              </div>
            </div>
          </>
        )}
      </SellerGate>
    </div>
  );
}
