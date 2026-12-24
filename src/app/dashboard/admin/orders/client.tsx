"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Banknote,
  MapPin,
  Package,
  ReceiptText,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { Pagination } from "@/components/pagination";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import {
  apiFetch,
  errorMessage,
  formatDate,
  formatDateTime,
  formatPrice,
} from "@/lib/api";
import type { Order, Pagination as PaginationMeta } from "@/lib/types";

interface AdminOrdersResponse {
  items: Order[];
  pagination: PaginationMeta;
}

const EMPTY_ORDERS: AdminOrdersResponse = {
  items: [],
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

const INPUT_CLASS = "h-10 rounded-xl bg-background";
const SELECT_CLASS =
  "h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    if (search) params.set("search", search);
    return `/api/admin/orders?${params.toString()}`;
  }, [page, status, paymentStatus, dateFrom, dateTo, search]);

  const {
    data: response,
    loading,
    error,
    reload,
  } = useApi<AdminOrdersResponse>(path, EMPTY_ORDERS, true);

  const orders = response.items;
  const pagination = response.pagination;

  const hasFilters = Boolean(
    status || paymentStatus || dateFrom || dateTo || search,
  );

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setStatus("");
    setPaymentStatus("");
    setDateFrom("");
    setDateTo("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const refund = async (order: Order) => {
    if (
      !window.confirm(
        `Refund ${formatPrice(order.amount)} to the buyer for "${order.listing?.title ?? order.listingTitle ?? "this order"}"? The order will be marked refunded and the buyer notified.`,
      )
    ) {
      return;
    }
    setBusyId(order.id);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/orders/${order.id}/refund`,
        { method: "PATCH", auth: true },
      );
      toast.success(res.message ?? "Order refunded");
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
        eyebrow="Admin console"
        title="Orders"
        description="Monitor every purchase across Bechedaw, search by buyer, seller or listing, and issue refunds for paid orders."
      />

      <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by buyer, seller, listing title or order ID…"
              aria-label="Search orders"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl px-5">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Order status
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className={SELECT_CLASS}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Payment status
            <select
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPage(1);
              }}
              className={SELECT_CLASS}
            >
              <option value="">All payments</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            From
            <Input
              type="date"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setPage(1);
              }}
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            To
            <Input
              type="date"
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value);
                setPage(1);
              }}
              className={INPUT_CLASS}
            />
          </label>
          {hasFilters && (
            <Button
              variant="ghost"
              className="h-10 rounded-xl px-3 text-muted-foreground"
              onClick={clearFilters}
            >
              <X className="size-4" /> Clear
            </Button>
          )}
          <span className="ml-auto pb-1 text-xs text-muted-foreground">
            {loading ? "Loading…" : `${pagination.total} order${pagination.total === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description={
            hasFilters
              ? "No orders match these filters. Try widening the date range or clearing the search."
              : "Orders will appear here as soon as buyers start checking out."
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                className="h-10 rounded-full px-5"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order) => {
              const busy = busyId === order.id;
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
                            Order{" "}
                            <span className="font-mono">
                              #{order.id.slice(-8).toUpperCase()}
                            </span>{" "}
                            · placed {formatDateTime(order.createdAt)}
                          </p>
                        </div>
                        <p className="font-heading text-lg font-semibold text-primary">
                          {formatPrice(order.amount)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={order.status} />
                        <StatusBadge value={order.paymentStatus} />
                        {(order.paymentMethod === "cod" ||
                          order.payment?.method === "cod") && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            <Banknote className="size-3.5" /> Cash on Delivery
                          </span>
                        )}
                        {order.payment && (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <ReceiptText className="size-3.5" />
                            <span className="font-mono">
                              {order.payment.transactionId}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="grid gap-3 pt-1 sm:grid-cols-2">
                        <div className="flex items-center gap-2.5 rounded-xl bg-background/70 p-2.5">
                          <UserAvatar
                            name={order.buyer?.name ?? "Buyer"}
                            src={order.buyer?.profileImage ?? null}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Buyer
                            </p>
                            <p className="truncate text-xs font-semibold">
                              {order.buyer?.name ?? "Bechedaw buyer"}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {order.buyer?.email ?? "—"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 rounded-xl bg-background/70 p-2.5">
                          <UserAvatar
                            name={order.seller?.businessName || order.seller?.name || "Seller"}
                            src={order.seller?.profileImage ?? null}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Seller
                            </p>
                            <p className="truncate text-xs font-semibold">
                              {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}
                            </p>
                            <p className="truncate text-[11px] text-muted-foreground">
                              {order.seller?.email ?? "—"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                        <MapPin className="mt-0.5 size-3.5 shrink-0" />
                        {order.shippingAddress}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                    <span className="text-xs text-muted-foreground">
                      Last updated {formatDate(order.updatedAt)}
                    </span>
                    <div className="ml-auto flex flex-wrap gap-2">
                      {order.paymentStatus === "paid" && (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => void refund(order)}
                        >
                          <RotateCcw className="size-3.5" />
                          {busy ? "Refunding…" : "Refund order"}
                        </Button>
                      )}
                      <ButtonLink
                        href={`/listings/${order.listingId}`}
                        variant="ghost"
                        size="sm"
                        className="rounded-full"
                      >
                        View listing
                      </ButtonLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}
