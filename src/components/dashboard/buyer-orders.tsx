"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Banknote,
  CreditCard,
  ExternalLink,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState } from "@/components/states";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/button-link";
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

export function BuyerOrders({
  detailBasePath = "/dashboard/user/orders",
}: {
  detailBasePath?: string;
} = {}) {
  const { data: orders, loading, error, reload } = useApi<Order[]>(
    "/api/orders",
    [],
    true,
  );
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = orders.filter((order) => filter === "all" || order.status === filter);

  const act = async (id: string, action: "cancel" | "deliver") => {
    if (action === "cancel" && !window.confirm("Cancel this order?")) return;
    setBusyId(id);
    try {
      await apiFetch(`/api/orders/${id}/${action}`, { method: "PATCH", auth: true });
      toast.success(action === "cancel" ? "Order cancelled" : "Order marked as delivered");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-2xl border border-border/80 bg-card"
          />
        ))}
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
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
          icon={Package}
          title={filter === "all" ? "No orders yet" : `No ${filter} orders`}
          description={
            filter === "all"
              ? "When you buy a pre-loved find, your orders and their delivery status will appear here."
              : "Try another status filter to see your other orders."
          }
          action={
            <ButtonLink href="/listings" className="h-10 rounded-full px-5 font-semibold">
              Browse listings
            </ButtonLink>
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((order) => {
            const busy = busyId === order.id;
            const isCod =
              order.paymentMethod === "cod" || order.payment?.method === "cod";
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
                    <SafeImage
                      src={order.listing?.image}
                      alt={order.listing?.title ?? order.listingTitle ?? "Order item"}
                    />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/listings/${order.listingId}`}
                          className="font-heading text-base font-semibold leading-snug hover:text-primary"
                        >
                          {order.listing?.title ?? order.listingTitle ?? "Pre-owned item"}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Sold by {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}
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
                        Placed {formatDate(order.createdAt)}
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
                    href={`${detailBasePath}/${order.id}`}
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                  >
                    <ExternalLink className="size-3.5" /> Order details
                  </ButtonLink>
                  {order.paymentStatus === "unpaid" &&
                    order.status === "pending" &&
                    !isCod && (
                      <ButtonLink
                        href={`/checkout/${order.listingId}`}
                        size="sm"
                        className="rounded-full"
                      >
                        <CreditCard className="size-3.5" /> Continue to payment
                      </ButtonLink>
                    )}
                  {order.paymentStatus === "failed" &&
                    order.status === "pending" &&
                    !isCod && (
                      <ButtonLink
                        href={`/checkout/${order.listingId}`}
                        size="sm"
                        className="rounded-full"
                      >
                        <CreditCard className="size-3.5" /> Retry payment
                      </ButtonLink>
                    )}
                  {((order.paymentStatus === "unpaid" &&
                    order.status === "pending") ||
                    (isCod &&
                      order.status === "confirmed" &&
                      order.paymentStatus !== "paid")) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => void act(order.id, "cancel")}
                    >
                      <XCircle className="size-3.5" /> Cancel
                    </Button>
                  )}
                  {order.status === "shipped" && (
                    <Button
                      size="sm"
                      disabled={busy}
                      className="rounded-full"
                      onClick={() => void act(order.id, "deliver")}
                    >
                      <Truck className="size-3.5" /> Mark as delivered
                    </Button>
                  )}
                  {isCod &&
                    order.status === "confirmed" &&
                    order.paymentStatus !== "paid" && (
                      <span className="text-xs text-muted-foreground">
                        Pay {formatPrice(order.amount)} in cash on delivery.
                      </span>
                    )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
