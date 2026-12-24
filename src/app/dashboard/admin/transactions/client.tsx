"use client";

import { useMemo, useState, type FormEvent } from "react";
import { CreditCard, Search, X } from "lucide-react";
import { Pagination } from "@/components/pagination";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApi } from "@/hooks/use-api";
import { formatDateTime, formatPrice } from "@/lib/api";
import type { Pagination as PaginationMeta, TransactionStatus } from "@/lib/types";

interface AdminTransaction {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: TransactionStatus;
  gatewayResponse?: unknown;
  createdAt: string;
  order: {
    id: string;
    status: string;
    paymentStatus: string;
    listingTitle: string;
    buyer: { id: string; name: string; email: string } | null;
    seller: {
      id: string;
      name: string;
      businessName?: string | null;
      email: string;
    } | null;
  } | null;
}

interface TransactionsResponse {
  items: AdminTransaction[];
  pagination: PaginationMeta;
}

const EMPTY_TRANSACTIONS: TransactionsResponse = {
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

const SELECT_CLASS =
  "h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const [method, setMethod] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const path = useMemo(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "12");
    if (status) params.set("status", status);
    if (method) params.set("method", method);
    if (search) params.set("search", search);
    return `/api/admin/transactions?${params.toString()}`;
  }, [page, status, method, search]);

  const {
    data: response,
    loading,
    error,
    reload,
  } = useApi<TransactionsResponse>(path, EMPTY_TRANSACTIONS, true);

  const transactions = response.items;
  const pagination = response.pagination;
  const hasFilters = Boolean(status || method || search);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setStatus("");
    setMethod("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Transactions"
        description="Every payment made through the Bechedaw gateway or Cash on Delivery, with buyer, seller and order context for reconciliation."
      />

      <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by transaction ID or order ID…"
              aria-label="Search transactions"
              className="h-10 rounded-xl bg-background pl-9"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl px-5">
            Search
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by transaction status"
            className={SELECT_CLASS}
          >
            <option value="">All statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <select
            value={method}
            onChange={(event) => {
              setMethod(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by payment method"
            className={SELECT_CLASS}
          >
            <option value="">All methods</option>
            <option value="cod">Cash on Delivery</option>
            <option value="sandbox">Sandbox</option>
            <option value="stripe">Stripe</option>
          </select>
          {hasFilters && (
            <Button
              variant="ghost"
              className="h-10 rounded-xl px-3 text-muted-foreground"
              onClick={clearFilters}
            >
              <X className="size-4" /> Clear
            </Button>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {loading
              ? "Loading…"
              : `${pagination.total} transaction${pagination.total === 1 ? "" : "s"}`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No transactions found"
          description={
            hasFilters
              ? "No payments match these filters. Try clearing them or searching for a different ID."
              : "Payment attempts will show up here as buyers check out."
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
          <div className="space-y-3">
            {transactions.map((txn) => (
              <article
                key={txn.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold">
                        {txn.transactionId}
                      </span>
                      <StatusBadge value={txn.status} />
                      <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {txn.method === "cod"
                          ? "Cash on Delivery"
                          : txn.method === "stripe"
                            ? "Stripe"
                            : txn.method === "sandbox"
                              ? "Sandbox"
                              : txn.method}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(txn.createdAt)}
                      {" · "}Order{" "}
                      <span className="font-mono">
                        #{txn.orderId.slice(-8).toUpperCase()}
                      </span>
                    </p>
                    {txn.order ? (
                      <div className="mt-2 space-y-1">
                        <p className="text-sm font-semibold">
                          {txn.order.listingTitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge value={txn.order.status} />
                          <StatusBadge value={txn.order.paymentStatus} />
                        </div>
                        <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                          <span className="font-medium text-foreground">
                            {txn.order.buyer?.name ?? "Buyer"}
                          </span>{" "}
                          ({txn.order.buyer?.email ?? "—"}) bought from{" "}
                          <span className="font-medium text-foreground">
                            {txn.order.seller?.businessName ||
                              txn.order.seller?.name ||
                              "Seller"}
                          </span>{" "}
                          ({txn.order.seller?.email ?? "—"})
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-muted-foreground">
                        The related order is no longer available.
                      </p>
                    )}
                  </div>
                  <p className="shrink-0 font-heading text-xl font-semibold text-primary">
                    {formatPrice(txn.amount)}
                  </p>
                </div>
              </article>
            ))}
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
