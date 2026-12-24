"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  Package,
  ReceiptText,
  RefreshCw,
  ShieldQuestion,
  ShoppingBag,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { formatDateTime, formatPrice } from "@/lib/api";
import type { Order } from "@/lib/types";

interface ReasonCopy {
  title: string;
  description: string;
  tip: string;
}

const REASONS: Record<string, ReasonCopy> = {
  payment_failed: {
    title: "Your payment didn't go through",
    description:
      "The payment attempt was declined or failed, so your order is not confirmed yet. If your bank or UPI app shows a debit, it will be auto-reversed within 5–7 business days.",
    tip: "No money is kept by Bechedaw for a failed payment. You can safely retry checkout for this item.",
  },
  payment_not_completed: {
    title: "Payment wasn't completed",
    description:
      "You left the payment page before finishing, so no charge was made. When the item is still available, your order stays reserved and ready for payment.",
    tip: "Pick up right where you left off — it only takes a moment to complete the payment.",
  },
  payment_not_configured: {
    title: "Payments are temporarily unavailable",
    description:
      "The payment gateway isn't ready right now, so a payment couldn't be started. Nothing has been charged to you.",
    tip: "Please try again in a little while, or contact support and we'll help you complete the purchase.",
  },
  invalid_session: {
    title: "That payment session expired",
    description:
      "We couldn't verify the payment session, so nothing was charged. Payment sessions are short-lived for your security.",
    tip: "Start a fresh checkout to generate a new secure payment session.",
  },
  cancelled: {
    title: "Payment cancelled",
    description:
      "You cancelled the payment before it was completed. No money was charged and your order is not confirmed yet.",
    tip: "You can retry payment whenever you're ready while the item is still available.",
  },
};

const GENERIC_REASON = REASONS.cancelled;

function CancelSkeleton() {
  return (
    <div className="page-shell py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-72 animate-pulse rounded-[2rem] border border-border/80 bg-card" />
        <div className="h-40 animate-pulse rounded-3xl border border-border/80 bg-card" />
      </div>
    </div>
  );
}

function CancelView() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const reasonKey = searchParams.get("reason") ?? "";
  const { user, isPending, isAuthenticated } = useAuth();

  const ready = !isPending && isAuthenticated && Boolean(orderId);
  const { data: order, loading } = useApi<Order | null>(
    ready ? `/api/orders/${encodeURIComponent(orderId)}` : null,
    null,
    true,
  );

  if (isPending || (ready && loading)) return <CancelSkeleton />;

  const copy = REASONS[reasonKey] ?? GENERIC_REASON;

  const ordersHref =
    user?.role === "admin"
      ? "/dashboard/admin/orders"
      : user?.role === "seller"
        ? "/dashboard/seller/purchases"
        : "/dashboard/user/orders";
  const detailHref = orderId
    ? user?.role === "admin"
      ? "/dashboard/admin/orders"
      : user?.role === "seller"
        ? `/dashboard/seller/purchases/${orderId}`
        : `/dashboard/user/orders/${orderId}`
    : ordersHref;

  const isCod =
    order?.paymentMethod === "cod" || order?.payment?.method === "cod";
  const isPaid = Boolean(
    order &&
      (order.paymentStatus === "paid" ||
        (!isCod &&
          (order.status === "confirmed" ||
            order.status === "shipped" ||
            order.status === "delivered"))),
  );
  const isClosed = Boolean(
    order && (order.status === "cancelled" || order.status === "refunded"),
  );
  const canRetry = Boolean(order && order.status === "pending" && order.paymentStatus !== "paid");
  const title = order?.listing?.title ?? order?.listingTitle ?? "this item";

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[26rem]"
        style={{
          backgroundImage:
            "radial-gradient(34rem 22rem at 50% 0%, oklch(0.8 0.145 74 / 16%), transparent 65%), radial-gradient(26rem 18rem at 10% 20%, oklch(0.6 0.2 25 / 8%), transparent 60%)",
        }}
      />

      <div className="page-shell py-10 sm:py-14">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Hero card */}
          <section className="overflow-hidden rounded-[2rem] border border-border/80 bg-card text-center shadow-[0_24px_60px_-40px_oklch(0.3_0.06_168/45%)]">
            <div className="px-6 pb-8 pt-10 sm:px-10">
              {isPaid ? (
                <>
                  <div className="relative mx-auto flex size-20 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-emerald-500/15" />
                    <span className="relative flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg">
                      <CheckCircle2 className="size-7" />
                    </span>
                  </div>
                  <span className="eyebrow mt-6">
                    <CheckCircle2 className="size-3.5" /> Payment already received
                  </span>
                  <h1 className="display-title mt-3 text-3xl sm:text-4xl">
                    Good news — this order is already paid
                  </h1>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    It looks like the payment for <strong>{title}</strong> went through
                    after all. There&apos;s nothing more you need to do — the seller has
                    been notified and will prepare your item.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <ButtonLink
                      href={`/payment/success?orderId=${encodeURIComponent(orderId)}`}
                      className="h-11 rounded-full px-6 font-semibold"
                    >
                      View payment confirmation
                    </ButtonLink>
                    <ButtonLink
                      href={detailHref}
                      variant="outline"
                      className="h-11 rounded-full px-6 font-semibold"
                    >
                      <ReceiptText className="size-4" /> View order details
                    </ButtonLink>
                  </div>
                </>
              ) : (
                <>
                  <div className="relative mx-auto flex size-20 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-amber-500/15" />
                    <span className="absolute inset-2 rounded-full bg-amber-500/15" />
                    <span className="relative flex size-14 items-center justify-center rounded-full bg-amber-500 text-white shadow-lg">
                      <X className="size-7" strokeWidth={3} />
                    </span>
                  </div>
                  <span className="eyebrow mt-6">
                    <AlertTriangle className="size-3.5 text-amber-600" /> Payment not completed
                  </span>
                  <h1 className="display-title mt-3 text-3xl sm:text-4xl">
                    {isClosed ? "This order was cancelled" : copy.title}
                  </h1>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {isClosed
                      ? "This order is closed, so no payment can be taken for it. If you were charged for a cancelled order, our support team can help sort it out."
                      : copy.description}
                  </p>
                  {order && (
                    <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-xs font-semibold text-muted-foreground">
                      <ShieldQuestion className="size-3.5 text-primary" /> No payment is due
                      right now
                      {orderId ? ` · Order #${orderId.slice(-8).toUpperCase()}` : ""}
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    {canRetry && order ? (
                      <ButtonLink
                        href={`/checkout/${order.listingId}`}
                        className="h-11 rounded-full px-6 font-semibold"
                      >
                        <RefreshCw className="size-4" /> Retry payment
                      </ButtonLink>
                    ) : (
                      <ButtonLink href="/listings" className="h-11 rounded-full px-6 font-semibold">
                        <ShoppingBag className="size-4" /> Browse other listings
                      </ButtonLink>
                    )}
                    {orderId && (
                      <ButtonLink
                        href={detailHref}
                        variant="outline"
                        className="h-11 rounded-full px-6 font-semibold"
                      >
                        <ReceiptText className="size-4" />
                        {isAuthenticated ? "View order" : "Log in to view order"}
                      </ButtonLink>
                    )}
                    <ButtonLink
                      href={isAuthenticated ? ordersHref : "/login"}
                      variant="ghost"
                      className="h-11 rounded-full px-6 font-semibold"
                    >
                      <ArrowLeft className="size-4" />
                      {isAuthenticated ? "My orders" : "Log in"}
                    </ButtonLink>
                  </div>
                </>
              )}
            </div>
          </section>

          {order && !isPaid && (
            <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              {/* Order snapshot */}
              <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
                <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                  <Package className="size-4.5 text-primary" /> Order snapshot
                </h2>
                <div className="mt-4 flex gap-4">
                  <Link
                    href={`/listings/${order.listingId}`}
                    className="block h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-secondary"
                  >
                    <SafeImage src={order.listing?.image} alt={title} />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Link
                      href={`/listings/${order.listingId}`}
                      className="font-heading text-base font-semibold leading-snug hover:text-primary"
                    >
                      {title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge value={order.status} />
                      <StatusBadge value={order.paymentStatus} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Placed {formatDateTime(order.createdAt)}
                    </p>
                    <p className="font-heading text-lg font-semibold text-primary">
                      {formatPrice(order.amount)}
                    </p>
                  </div>
                </div>

                <dl className="mt-4 space-y-2.5 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt>Order reference</dt>
                    <dd className="font-mono font-semibold text-foreground">
                      #{order.id.slice(-8).toUpperCase()}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt>Seller</dt>
                    <dd className="font-semibold text-foreground">
                      {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt>Shipping to</dt>
                    <dd className="max-w-[70%] text-right font-medium text-foreground/80">
                      {order.shippingAddress}
                    </dd>
                  </div>
                  {order.payment && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <dt>Latest attempt</dt>
                      <dd className="font-mono font-semibold text-foreground">
                        {order.payment.transactionId}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>

              {/* What you can do */}
              <div className="space-y-5">
                <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
                  <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
                    <HelpCircle className="size-4.5 text-primary" /> What you can do now
                  </h2>
                  <ul className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <li className="flex items-start gap-2.5">
                      <RefreshCw className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{copy.tip}</span>
                    </li>
                    {canRetry && (
                      <li className="flex items-start gap-2.5">
                        <CreditCard className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>
                          Retry with the same or another method. If the item sells to
                          someone else in the meantime, you won&apos;t be charged.
                        </span>
                      </li>
                    )}
                    <li className="flex items-start gap-2.5">
                      <ShieldQuestion className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>
                        If money left your account but the order isn&apos;t marked paid,
                        share the transaction ID with{" "}
                        <Link href="/contact" className="font-semibold text-primary hover:underline">
                          support
                        </Link>{" "}
                        — we&apos;ll reconcile it with the gateway.
                      </span>
                    </li>
                  </ul>
                  {canRetry && order && (
                    <ButtonLink
                      href={`/checkout/${order.listingId}`}
                      className="mt-5 h-11 w-full rounded-full font-semibold"
                    >
                      <RefreshCw className="size-4" /> Retry payment for {formatPrice(order.amount)}
                    </ButtonLink>
                  )}
                </section>

                <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
                  <p className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                    Never pay a seller directly outside Bechedaw, and never share OTPs or
                    UPI PINs. Payments made off-platform aren&apos;t protected.
                  </p>
                </section>
              </div>
            </div>
          )}

          {!order && (
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                <CreditCard className="size-4.5 text-primary" /> Still want the item?
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {copy.tip} You can also check your orders page to see whether this order is
                still waiting for payment, or browse other listings from our community.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink href="/listings" variant="outline" className="h-10 rounded-full px-5">
                  <ShoppingBag className="size-4" /> Browse listings
                </ButtonLink>
                <ButtonLink
                  href={isAuthenticated ? ordersHref : "/login"}
                  variant="ghost"
                  className="h-10 rounded-full px-5"
                >
                  {isAuthenticated ? "Go to my orders" : "Log in"}
                </ButtonLink>
                <ButtonLink href="/contact" variant="ghost" className="h-10 rounded-full px-5">
                  Contact support
                </ButtonLink>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<CancelSkeleton />}>
      <CancelView />
    </Suspense>
  );
}
