"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Banknote,
  ExternalLink,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { SellerGate, useSellerAccess } from "@/components/dashboard/seller-guard";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatPrice } from "@/lib/api";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number];

export default function SellerOrdersPage() {
  const { user, approved } = useSellerAccess();
  const { data: orders, loading, error, reload } = useApi<Order[]>(
    approved ? "/api/seller/orders" : null,
    [],
    true,
  );
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = orders.filter(
    (order) => filter === "all" || order.status === filter,
  );
  const awaitingShipment = orders.filter(
    (order) =>
      order.status === "confirmed" &&
      (order.paymentStatus === "paid" ||
        order.paymentMethod === "cod" ||
        order.payment?.method === "cod"),
  ).length;

  const ship = async (order: Order) => {
    const isCod =
      order.paymentMethod === "cod" || order.payment?.method === "cod";
    if (
      !window.confirm(
        isCod
          ? "Mark this cash on delivery order as shipped? The buyer will be notified and should pay cash on delivery."
          : "Mark this order as shipped? The buyer will be notified and can confirm delivery.",
      )
    ) {
      return;
    }
    setBusyId(order.id);
    try {
      await apiFetch(`/api/seller/orders/${order.id}/ship`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Order marked as shipped");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller dashboard"
        title="Sales & orders"
        description="Pack and ship paid and cash-on-delivery orders, and keep an eye on every sale from your shop."
        actions={
          <ButtonLink
            href="/dashboard/seller/listings"
            variant="outline"
            className="h-10 rounded-full px-5"
          >
            <Package className="size-4" /> My listings
          </ButtonLink>
        }
      />

      <SellerGate user={user} approved={approved}>
        {awaitingShipment > 0 && !loading && !error && (
          <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-brand-saffron/40 bg-brand-saffron/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 font-medium">
              <Truck className="size-4 text-primary" />
              {awaitingShipment} confirmed order{awaitingShipment === 1 ? "" : "s"} waiting
              to be shipped.
            </p>
            <button
              type="button"
              onClick={() => setFilter("confirmed")}
              className="self-start text-xs font-semibold text-primary hover:underline sm:self-auto"
            >
              Show confirmed orders
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-2xl border border-border/80 bg-card"
              />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders yet"
            description="When a buyer pays for one of your listings, the order will appear here with their shipping address so you can dispatch it."
            action={
              <ButtonLink
                href="/dashboard/seller/listings/create"
                className="h-10 rounded-full px-5"
              >
                Create a listing
              </ButtonLink>
            }
          />
        ) : (
          <div className="space-y-5">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={cn(
                    "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                    filter === status
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {status === "all" ? "All orders" : status}
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title={`No ${filter === "all" ? "" : `${filter} `}orders`}
                description="Try another status filter to see your other orders."
                action={
                  <Button
                    variant="outline"
                    className="h-10 rounded-full px-5"
                    onClick={() => setFilter("all")}
                  >
                    Show all orders
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {visible.map((order) => {
                  const busy = busyId === order.id;
                  const isCod =
                    order.paymentMethod === "cod" ||
                    order.payment?.method === "cod";
                  const canShip =
                    order.status === "confirmed" &&
                    (order.paymentStatus === "paid" || isCod);
                  const title =
                    order.listing?.title ?? order.listingTitle ?? "Pre-owned item";
                  return (
                    <article
                      key={order.id}
                      className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <Link
                          href={`/listings/${order.listingId}`}
                          className="block h-24 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-32"
                        >
                          <SafeImage src={order.listing?.image} alt={title} />
                        </Link>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/listings/${order.listingId}`}
                                className="font-heading text-base font-semibold leading-snug hover:text-primary"
                              >
                                {title}
                              </Link>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Buyer: {order.buyer?.name ?? "Bechedaw buyer"}
                                {order.buyer?.email ? ` · ${order.buyer.email}` : ""}
                              </p>
                            </div>
                            <p className="font-heading text-lg font-semibold text-primary">
                              {formatPrice(order.amount)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge value={order.status} />
                            <StatusBadge value={order.paymentStatus} />
                            {isCod && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                <Banknote className="size-3.5" /> Cash on Delivery
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              Ordered {formatDate(order.createdAt)}
                            </span>
                          </div>
                          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                            <MapPin className="mt-0.5 size-3.5 shrink-0" />
                            {order.shippingAddress}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                        <ButtonLink
                          href={`/dashboard/seller/orders/${order.id}`}
                          variant="outline"
                          size="sm"
                          className="rounded-full"
                        >
                          <ExternalLink className="size-3.5" /> Order details
                        </ButtonLink>
                        {canShip && (
                          <Button
                            size="sm"
                            disabled={busy}
                            className="rounded-full"
                            onClick={() => void ship(order)}
                          >
                            <Truck className="size-3.5" />
                            {busy ? "Updating…" : "Mark as shipped"}
                          </Button>
                        )}
                        {order.status === "shipped" && (
                          <span className="text-xs text-muted-foreground">
                            In transit — waiting for the buyer to confirm delivery.
                          </span>
                        )}
                        {order.status === "delivered" && (
                          <span className="text-xs text-muted-foreground">
                            {isCod
                              ? "Delivered to the buyer and cash collected."
                              : "Delivered to the buyer. Nice work!"}
                          </span>
                        )}
                        {order.status === "pending" && order.paymentStatus !== "paid" && (
                          <span className="text-xs text-muted-foreground">
                            Awaiting payment from the buyer — don&apos;t ship yet.
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </SellerGate>
    </div>
  );
}
