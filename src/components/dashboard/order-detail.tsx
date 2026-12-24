"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  CreditCard,
  MapPin,
  MessageSquareQuote,
  Package,
  ReceiptText,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { EmptyState, ErrorState } from "@/components/states";
import { RatingStars } from "@/components/rating-stars";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import {
  apiFetch,
  errorMessage,
  formatDate,
  formatDateTime,
  formatPrice,
} from "@/lib/api";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

function ReviewForm({
  orderId,
  onDone,
}: {
  orderId: string;
  onDone: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (rating < 1) {
      setError("Please choose a star rating first.");
      return;
    }
    if (comment.trim().length < 3) {
      setError("Please write a short review (at least 3 characters).");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/reviews", {
        method: "POST",
        auth: true,
        body: { orderId, rating, comment: comment.trim() },
      });
      toast.success("Thank you for sharing your review!");
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}
      <div className="space-y-2">
        <p className="text-sm font-medium">Your rating</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              aria-pressed={rating >= value}
              className="rounded-md p-0.5 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "size-7",
                  value <= rating
                    ? "fill-brand-saffron text-brand-saffron"
                    : "fill-transparent text-border",
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="review-comment" className="text-sm font-medium">
          Your review
        </label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          rows={3}
          placeholder="How was the item? Did it match the description and reach you safely?"
          className="rounded-xl bg-background"
        />
      </div>
      <Button
        type="submit"
        disabled={submitting}
        className="h-10 rounded-full px-5 font-semibold"
      >
        <MessageSquareQuote className="size-4" />
        {submitting ? "Submitting…" : "Submit review"}
      </Button>
    </form>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-5 w-40 animate-pulse rounded-full bg-secondary" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="h-80 animate-pulse rounded-3xl border border-border/80 bg-card" />
        <div className="h-64 animate-pulse rounded-3xl border border-border/80 bg-card" />
      </div>
    </div>
  );
}

function InfoRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="min-w-0 text-sm font-medium sm:text-right">{children}</dd>
    </div>
  );
}

export function OrderDetail({
  orderId,
  role,
  backHref,
  backLabel,
}: {
  orderId: string;
  role: "buyer" | "seller";
  backHref: string;
  backLabel: string;
}) {
  const path = orderId ? `/api/orders/${encodeURIComponent(orderId)}` : null;
  const { data: order, loading, error, reload } = useApi<Order | null>(
    path,
    null,
    true,
  );
  const [busy, setBusy] = useState(false);

  const act = async (action: "cancel" | "deliver" | "ship") => {
    if (!order) return;
    if (action === "cancel" && !window.confirm("Cancel this order?")) return;
    setBusy(true);
    try {
      const url =
        action === "ship"
          ? `/api/seller/orders/${order.id}/ship`
          : `/api/orders/${order.id}/${action}`;
      await apiFetch(url, { method: "PATCH", auth: true });
      toast.success(
        action === "cancel"
          ? "Order cancelled"
          : action === "deliver"
            ? "Order marked as delivered"
            : "Order marked as shipped",
      );
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <DetailSkeleton />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (!order) {
    return (
      <EmptyState
        icon={Package}
        title="Order not found"
        description="This order may have been removed, or the link is no longer valid."
        action={
          <ButtonLink href={backHref} variant="outline" className="h-10 rounded-full px-5">
            <ArrowLeft className="size-4" /> {backLabel}
          </ButtonLink>
        }
      />
    );
  }

  const listingTitle = order.listing?.title ?? "Pre-owned item";
  const counterpart =
    role === "buyer"
      ? {
          label: "Sold by",
          name: order.seller?.businessName || order.seller?.name || "Bechedaw seller",
          secondary: order.seller?.name ?? "",
          email: order.seller?.email,
          image: order.seller?.profileImage ?? null,
        }
      : {
          label: "Buyer",
          name: order.buyer?.name || "Bechedaw buyer",
          secondary: "",
          email: order.buyer?.email,
          image: order.buyer?.profileImage ?? null,
        };

  const isCod = order.paymentMethod === "cod" || order.payment?.method === "cod";
  const paymentMethodLabel = isCod
    ? "Cash on Delivery"
    : order.payment?.method === "sandbox"
      ? "Online card payment (sandbox)"
      : order.payment?.method === "stripe"
        ? "Online card payment (Stripe)"
        : "Online card payment";

  const canPay =
    role === "buyer" &&
    !isCod &&
    order.status === "pending" &&
    (order.paymentStatus === "unpaid" || order.paymentStatus === "failed");
  const canCancel =
    role === "buyer" &&
    (order.status === "pending" ||
      (isCod && order.status === "confirmed" && order.paymentStatus !== "paid"));
  const canDeliver = role === "buyer" && order.status === "shipped";
  const canShip =
    role === "seller" &&
    order.status === "confirmed" &&
    (order.paymentStatus === "paid" || isCod);
  const canReview =
    role === "buyer" && order.status === "delivered" && !order.review;

  return (
    <div className="space-y-5">
      <div>
        <ButtonLink
          href={backHref}
          variant="ghost"
          size="sm"
          className="-ml-2 rounded-full px-3 text-muted-foreground"
        >
          <ArrowLeft className="size-4" /> {backLabel}
        </ButtonLink>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <span className="eyebrow">Order #{order.id.slice(-8).toUpperCase()}</span>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {listingTitle}
          </h1>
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
        </div>
        <p className="font-heading text-2xl font-semibold text-primary sm:text-3xl">
          {formatPrice(order.amount)}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href={`/listings/${order.listingId}`}
                className="block h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-secondary sm:w-44"
              >
                <SafeImage src={order.listing?.image} alt={listingTitle} />
              </Link>
              <div className="min-w-0 flex-1 space-y-2">
                <Link
                  href={`/listings/${order.listingId}`}
                  className="font-heading text-lg font-semibold leading-snug hover:text-primary"
                >
                  {listingTitle}
                </Link>
                <div className="flex flex-wrap items-center gap-2">
                  {order.listing?.condition && (
                    <StatusBadge value={order.listing.condition} />
                  )}
                  {order.listing?.location && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" /> {order.listing.location}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-primary">
                  {formatPrice(order.amount)}
                </p>
                <ButtonLink
                  href={`/listings/${order.listingId}`}
                  variant="outline"
                  size="sm"
                  className="mt-1 rounded-full"
                >
                  View listing
                </ButtonLink>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-border/70 pt-5">
              <InfoRow label="Shipping address">
                <span className="inline-flex items-start gap-1.5 text-left sm:justify-end">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                  {order.shippingAddress}
                </span>
              </InfoRow>
              <InfoRow label="Payment method">
                <span className="inline-flex items-center gap-1.5">
                  {isCod ? (
                    <Banknote className="size-3.5 text-muted-foreground" />
                  ) : (
                    <CreditCard className="size-3.5 text-muted-foreground" />
                  )}
                  {paymentMethodLabel}
                </span>
              </InfoRow>
              <InfoRow label="Order placed">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-muted-foreground" />
                  {formatDateTime(order.createdAt)}
                </span>
              </InfoRow>
              <InfoRow label="Last updated">{formatDateTime(order.updatedAt)}</InfoRow>
            </dl>

            {isCod &&
              order.paymentStatus !== "paid" &&
              order.status !== "cancelled" &&
              order.status !== "refunded" && (
                <p className="mt-4 flex items-start gap-2 rounded-xl bg-brand-saffron/15 px-3 py-2.5 text-xs leading-relaxed text-foreground">
                  <Banknote className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>
                    Cash on Delivery: pay{" "}
                    <span className="font-semibold">
                      {formatPrice(order.amount)}
                    </span>{" "}
                    in cash when your item is delivered. The payment is marked paid
                    once delivery is confirmed.
                  </span>
                </p>
              )}
          </section>

          {order.payment && (
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                <ReceiptText className="size-4.5 text-primary" /> Payment receipt
              </h2>
              <dl className="mt-4 space-y-3">
                <InfoRow label="Transaction ID">
                  <span className="break-all font-mono text-xs">{order.payment.transactionId}</span>
                </InfoRow>
                <InfoRow label="Method">
                  <span>{paymentMethodLabel}</span>
                </InfoRow>
                <InfoRow label="Amount">{formatPrice(order.payment.amount)}</InfoRow>
                <InfoRow label="Status">
                  <StatusBadge value={order.payment.status} />
                </InfoRow>
                <InfoRow label="Initiated">{formatDateTime(order.payment.createdAt)}</InfoRow>
              </dl>
            </section>
          )}

          {(canReview || order.review) && (
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                <MessageSquareQuote className="size-4.5 text-primary" /> Your review
              </h2>
              {order.review ? (
                <div className="mt-4 space-y-2">
                  <RatingStars rating={order.review.rating} />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    “{order.review.comment}”
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Submitted {formatDate(order.review.createdAt)}
                  </p>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="mb-4 text-sm text-muted-foreground">
                    Your order was delivered. Share your experience to help other buyers
                    shop with confidence.
                  </p>
                  <ReviewForm orderId={order.id} onDone={reload} />
                </div>
              )}
            </section>
          )}
        </div>

        <div className="space-y-5">
          <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {counterpart.label}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <UserAvatar
                name={counterpart.name}
                src={counterpart.image}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold">{counterpart.name}</p>
                {counterpart.secondary && (
                  <p className="truncate text-xs text-muted-foreground">
                    {counterpart.secondary}
                  </p>
                )}
                {counterpart.email && (
                  <p className="truncate text-xs text-muted-foreground">
                    {counterpart.email}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {role === "buyer"
                ? isCod
                  ? "Keep the exact cash amount ready when your item arrives. Only mark the order delivered after paying."
                  : "All communication and payments for this order stay on Bechedaw for your safety."
                : isCod
                  ? "This is a Cash on Delivery order. Ship it and collect the cash amount when the order is delivered."
                  : "Orders are paid through Bechedaw's verified payment gateway before shipping."}
            </p>
          </section>

          <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-heading text-lg font-semibold tracking-tight">
              {role === "buyer" ? "What you can do" : "Fulfilment"}
            </h2>
            <div className="mt-4 flex flex-col gap-2.5">
              {canPay && (
                <ButtonLink
                  href={`/checkout/${order.listingId}`}
                  className="h-11 w-full rounded-full font-semibold"
                >
                  <CreditCard className="size-4" />
                  {order.paymentStatus === "failed" ? "Retry payment" : "Continue to payment"}
                </ButtonLink>
              )}
              {canDeliver && (
                <>
                  <Button
                    className="h-11 w-full rounded-full font-semibold"
                    disabled={busy}
                    onClick={() => void act("deliver")}
                  >
                    <Truck className="size-4" /> Mark as delivered
                  </Button>
                  {isCod && order.paymentStatus !== "paid" && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Only confirm delivery after you have paid the cash amount.
                      Delivery confirmation marks the cash on delivery payment as
                      collected.
                    </p>
                  )}
                </>
              )}
              {canShip && (
                <Button
                  className="h-11 w-full rounded-full font-semibold"
                  disabled={busy}
                  onClick={() => void act("ship")}
                >
                  <Truck className="size-4" /> Mark as shipped
                </Button>
              )}
              {canCancel && (
                <Button
                  variant="ghost"
                  className="h-11 w-full rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                  disabled={busy}
                  onClick={() => void act("cancel")}
                >
                  <XCircle className="size-4" /> Cancel order
                </Button>
              )}
              {!canPay && !canDeliver && !canShip && !canCancel && (
                <p className="text-sm text-muted-foreground">
                  {order.status === "delivered"
                    ? role === "buyer"
                      ? "This order is complete. Thanks for shopping on Bechedaw!"
                      : "This order was delivered to the buyer."
                    : order.status === "shipped"
                      ? role === "seller"
                        ? "This order is on its way. The buyer can mark it delivered once it arrives."
                        : "Your order is on its way. Mark it delivered once you receive it."
                      : order.status === "cancelled"
                        ? "This order was cancelled and no payment is due."
                        : order.status === "refunded"
                          ? "This order was refunded. The amount is returned via the original payment method."
                          : "No actions are needed right now. We'll notify you when something changes."}
                </p>
              )}
              {role === "buyer" && (
                <ButtonLink
                  href="/listings"
                  variant="outline"
                  className="h-11 w-full rounded-full"
                >
                  Continue shopping
                </ButtonLink>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
