"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Package,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { useApi } from "@/hooks/use-api";
import { formatDateTime, formatPrice } from "@/lib/api";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

function SuccessSkeleton() {
  return (
    <div className="page-shell py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-72 animate-pulse rounded-[2rem] border border-border/80 bg-card" />
        <div className="h-56 animate-pulse rounded-3xl border border-border/80 bg-card" />
      </div>
    </div>
  );
}

function SuccessView() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const { user, isPending, isAuthenticated } = useAuth();

  const ready = !isPending && isAuthenticated && Boolean(orderId);
  const { data: order, loading } = useApi<Order | null>(
    ready ? `/api/orders/${encodeURIComponent(orderId)}` : null,
    null,
    true,
  );

  if (isPending || (ready && loading)) return <SuccessSkeleton />;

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

  const title = order?.listing?.title ?? order?.listingTitle ?? "Your order";
  const payment = order?.payment;
  const isCod = Boolean(
    order && (order.paymentMethod === "cod" || payment?.method === "cod"),
  );
  const isPaid = order ? order.paymentStatus === "paid" : true;
  const status = order?.status ?? "confirmed";

  const timeline = isCod
    ? [
        {
          label: "Cash on Delivery order placed",
          hint: "Your order is confirmed — no online payment needed now",
          done: true,
          current: false,
        },
        {
          label: "Order confirmed",
          hint: "Seller has been notified to pack your item",
          done: true,
          current: false,
        },
        {
          label: "Shipped by seller",
          hint:
            status === "shipped" || status === "delivered"
              ? "Your item is on its way"
              : "You'll get a notification once it's dispatched",
          done: status === "shipped" || status === "delivered",
          current: status === "confirmed",
        },
        {
          label: "Pay cash & receive",
          hint:
            status === "delivered"
              ? "Delivered and cash payment collected — leave a review from your order"
              : order
                ? `Pay ${formatPrice(order.amount)} in cash when your item arrives`
                : "Pay in cash when your item arrives",
          done: status === "delivered",
          current: status === "shipped",
        },
      ]
    : [
        {
          label: "Payment received",
          hint: "Verified securely by Bechedaw",
          done: true,
          current: false,
        },
        {
          label: "Order confirmed",
          hint: "Seller has been notified to pack your item",
          done: true,
          current: false,
        },
        {
          label: "Shipped by seller",
          hint:
            status === "shipped" || status === "delivered"
              ? "Your item is on its way"
              : "You'll get a notification once it's dispatched",
          done: status === "shipped" || status === "delivered",
          current: status === "confirmed",
        },
        {
          label: "Delivered & reviewed",
          hint:
            status === "delivered"
              ? "Marked delivered — leave a review from your order"
              : "Confirm delivery, then share your review",
          done: status === "delivered",
          current: status === "shipped",
        },
      ];

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[26rem]"
        style={{
          backgroundImage:
            "radial-gradient(34rem 22rem at 50% 0%, oklch(0.72 0.15 155 / 16%), transparent 65%), radial-gradient(26rem 18rem at 90% 20%, oklch(0.8 0.145 74 / 14%), transparent 60%)",
        }}
      />

      <div className="page-shell py-10 sm:py-14">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Hero card */}
          <section className="overflow-hidden rounded-[2rem] border border-border/80 bg-card text-center shadow-[0_24px_60px_-40px_oklch(0.3_0.06_168/45%)]">
            <div className="relative px-6 pb-8 pt-10 sm:px-10">
              <div className="relative mx-auto flex size-20 items-center justify-center">
                <span className="absolute inset-0 animate-pulse rounded-full bg-emerald-500/15" />
                <span className="absolute inset-2 rounded-full bg-emerald-500/20" />
                <span className="relative flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg">
                  {isCod ? (
                    <Banknote className="size-8" strokeWidth={2.5} />
                  ) : (
                    <Check className="size-8" strokeWidth={3} />
                  )}
                </span>
              </div>

              <span className="eyebrow mt-6">
                {isCod ? (
                  <>
                    <Banknote className="size-3.5" /> Cash on Delivery order
                  </>
                ) : (
                  <>
                    <ShieldCheck className="size-3.5" /> Payment verified
                  </>
                )}
              </span>
              <h1 className="display-title mt-3 text-3xl sm:text-4xl">
                {isCod
                  ? isPaid
                    ? "Order delivered & paid!"
                    : "Cash on delivery order confirmed!"
                  : isPaid
                    ? "Payment successful!"
                    : "Thanks for your order!"}
              </h1>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {isCod
                  ? isPaid
                    ? "Your order was delivered and the cash on delivery payment has been collected. Thanks for shopping on Bechedaw!"
                    : "Your order is confirmed and the seller has been notified. Please keep the cash amount ready when your item is delivered — no online payment is needed right now."
                  : isPaid
                    ? "Your payment was verified on our server and your order is now confirmed. The seller has been notified and will prepare your item for shipping."
                    : "We're waiting for the payment confirmation from the gateway. This page updates as soon as the server verifies it."}
              </p>

              {order && (
                <p className="mt-5 font-heading text-4xl font-semibold tracking-tight text-primary">
                  {formatPrice(order.amount)}
                </p>
              )}

              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <ButtonLink href={detailHref} className="h-11 rounded-full px-6 font-semibold">
                  {isAuthenticated
                    ? order
                      ? "View order details"
                      : "Go to my orders"
                    : "Go to my dashboard"}
                  <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink
                  href="/listings"
                  variant="outline"
                  className="h-11 rounded-full px-6 font-semibold"
                >
                  <ShoppingBag className="size-4" /> Continue shopping
                </ButtonLink>
              </div>
              {!isAuthenticated && (
                <p className="mt-3 text-xs text-muted-foreground">
                  <Link
                    href={`/login?next=${encodeURIComponent("/dashboard/user/orders")}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    Log in
                  </Link>{" "}
                  with the account you used at checkout to track this order.
                </p>
              )}
            </div>

            {order && (
              <div className="border-t border-border/70 bg-background/50 px-6 py-5 text-left sm:px-10">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-border/70 bg-card px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Order reference
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold">
                      #{order.id.slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-card px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {isCod ? "COD reference" : "Transaction ID"}
                    </p>
                    <p className="mt-1 break-all font-mono text-sm font-semibold">
                      {payment?.transactionId ?? "Pending"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-card px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {isCod ? "Ordered on" : "Paid on"}
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatDateTime(payment?.createdAt ?? order.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {order && !isPaid && isCod && (
            <div className="flex flex-col gap-3 rounded-2xl border border-brand-saffron/40 bg-brand-saffron/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2.5 text-sm leading-relaxed">
                <Banknote className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Pay <strong>{formatPrice(order.amount)}</strong> in cash when your
                  item is delivered. The payment will be recorded automatically when
                  delivery is confirmed.
                </span>
              </p>
              <ButtonLink
                href={detailHref}
                variant="outline"
                className="h-10 shrink-0 rounded-full px-5 font-semibold"
              >
                View order
              </ButtonLink>
            </div>
          )}

          {order && !isPaid && !isCod && (
            <div className="flex flex-col gap-3 rounded-2xl border border-brand-saffron/40 bg-brand-saffron/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2.5 text-sm leading-relaxed">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Payment hasn&apos;t been confirmed for this order yet. If you completed
                  payment, give it a moment and refresh — otherwise you can retry from the
                  order page.
                </span>
              </p>
              <ButtonLink
                href={`/checkout/${order.listingId}`}
                className="h-10 shrink-0 rounded-full px-5 font-semibold"
              >
                Retry payment
              </ButtonLink>
            </div>
          )}

          {order && (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              {/* Item card */}
              <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
                <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                  <Package className="size-4.5 text-primary" /> Order summary
                </h2>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row">
                  <Link
                    href={`/listings/${order.listingId}`}
                    className="block h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-secondary sm:w-36"
                  >
                    <SafeImage src={order.listing?.image} alt={title} />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-2">
                    <Link
                      href={`/listings/${order.listingId}`}
                      className="font-heading text-lg font-semibold leading-snug hover:text-primary"
                    >
                      {title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge value={order.status} />
                      <StatusBadge value={order.paymentStatus} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Placed {formatDateTime(order.createdAt)}
                    </p>
                    <p className="font-heading text-xl font-semibold text-primary">
                      {formatPrice(order.amount)}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 space-y-3 border-t border-border/70 pt-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Store className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Sold by
                      </dt>
                      <dd className="mt-0.5 font-medium">
                        {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Shipping to
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-muted-foreground">
                        {order.shippingAddress}
                      </dd>
                    </div>
                  </div>
                  {payment && (
                    <div className="flex items-start gap-2.5">
                      {isCod ? (
                        <Banknote className="mt-0.5 size-4 shrink-0 text-primary" />
                      ) : (
                        <CreditCard className="mt-0.5 size-4 shrink-0 text-primary" />
                      )}
                      <div className="min-w-0">
                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Payment method
                        </dt>
                        <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-medium">
                          {isCod
                            ? "Cash on Delivery"
                            : payment.method === "sandbox"
                              ? "Online card payment (sandbox)"
                              : payment.method === "stripe"
                                ? "Online card payment (Stripe)"
                                : payment.method}
                          <span className="font-mono text-xs font-normal text-muted-foreground">
                            {payment.transactionId}
                          </span>
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>
              </section>

              {/* Timeline + next steps */}
              <div className="space-y-5">
                <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
                  <h2 className="font-heading text-lg font-semibold tracking-tight">
                    What happens next
                  </h2>
                  <ol className="mt-4 space-y-4">
                    {timeline.map((step, index) => (
                      <li key={step.label} className="flex items-start gap-3">
                        <span
                          className={cn(
                            "relative flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                            step.done
                              ? "bg-emerald-600 text-white"
                              : step.current
                                ? "bg-brand-saffron/30 text-brand-ink ring-2 ring-brand-saffron/50"
                                : "bg-secondary text-muted-foreground",
                          )}
                        >
                          {step.done ? (
                            <Check className="size-3.5" strokeWidth={3} />
                          ) : step.current ? (
                            <Clock className="size-3.5" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-sm font-semibold",
                              !step.done && !step.current && "text-muted-foreground",
                            )}
                          >
                            {step.label}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {step.hint}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm">
                  <h2 className="flex items-center gap-2 font-heading text-base font-semibold">
                    <BadgeCheck className="size-4.5 text-primary" /> Buyer protection
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    If your item never arrives or isn&apos;t as described, contact our
                    support team from the order page. Admins can issue refunds for paid
                    orders.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <ButtonLink
                      href={ordersHref}
                      variant="ghost"
                      size="sm"
                      className="rounded-full"
                    >
                      My orders
                    </ButtonLink>
                    <ButtonLink href="/contact" variant="ghost" size="sm" className="rounded-full">
                      Contact support
                    </ButtonLink>
                  </div>
                </section>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Amount and status
                  verified by the Bechedaw server
                  <ReceiptText className="ml-1 size-3.5" />
                </div>
              </div>
            </div>
          )}

          {!order && (
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                <Truck className="size-4.5 text-primary" /> What happens next
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Once payment is confirmed, the seller is notified to pack your item and
                mark it shipped. You&apos;ll receive notifications at each step, and once
                it&apos;s delivered you can leave a review from your orders page.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink href={ordersHref} variant="outline" className="h-10 rounded-full px-5">
                  <ReceiptText className="size-4" /> My orders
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

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<SuccessSkeleton />}>
      <SuccessView />
    </Suspense>
  );
}
