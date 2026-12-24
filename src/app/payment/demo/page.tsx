"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  FlaskConical,
  LockKeyhole,
  MapPin,
  Package,
  ReceiptText,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDateTime, formatPrice } from "@/lib/api";
import type { Order, Payment } from "@/lib/types";

function DemoShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[24rem]"
        style={{
          backgroundImage:
            "radial-gradient(34rem 20rem at 85% 0%, oklch(0.8 0.145 74 / 16%), transparent 60%), radial-gradient(28rem 20rem at 0% 15%, oklch(0.36 0.07 168 / 10%), transparent 60%)",
        }}
      />
      <div className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-5xl space-y-6">{children}</div>
      </div>
    </div>
  );
}

function DemoSkeleton() {
  return (
    <DemoShell>
      <div className="h-8 w-48 animate-pulse rounded-full bg-secondary" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="h-[28rem] animate-pulse rounded-3xl border border-border/80 bg-card" />
        <div className="h-80 animate-pulse rounded-3xl border border-border/80 bg-card" />
      </div>
    </DemoShell>
  );
}

function DemoContent({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const {
    data: payments,
    loading: paymentsLoading,
    error: paymentsError,
    reload: reloadPayments,
  } = useApi<Payment[]>("/api/payments/mine", [], true);

  const payment = payments.find((item) => String(item.id) === paymentId) ?? null;

  const {
    data: order,
    loading: orderLoading,
    error: orderError,
    reload: reloadOrder,
  } = useApi<Order | null>(
    payment ? `/api/orders/${encodeURIComponent(String(payment.orderId))}` : null,
    null,
    true,
  );

  const [busy, setBusy] = useState<"success" | "failed" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (paymentsLoading) return <DemoSkeleton />;

  if (paymentsError) {
    return (
      <DemoShell>
        <ErrorState message={paymentsError} onRetry={reloadPayments} />
        <div className="flex justify-center">
          <ButtonLink href="/dashboard/user/orders" variant="outline" className="h-11 rounded-full px-5">
            <ArrowLeft className="size-4" /> Back to my orders
          </ButtonLink>
        </div>
      </DemoShell>
    );
  }

  if (!paymentId || !payment) {
    return (
      <DemoShell>
        <EmptyState
          icon={ReceiptText}
          title="Payment not found"
          description="We couldn't find this payment under your account. It may belong to a different user, or the link is incomplete."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/dashboard/user/orders" className="h-10 rounded-full px-5">
                My orders
              </ButtonLink>
              <ButtonLink href="/listings" variant="outline" className="h-10 rounded-full px-5">
                Browse listings
              </ButtonLink>
            </div>
          }
        />
      </DemoShell>
    );
  }

  const title = order?.listing?.title ?? order?.listingTitle ?? "Pre-owned item";

  const isPaid = payment.status === "paid" || order?.paymentStatus === "paid";
  const isRefunded = payment.status === "refunded" || order?.paymentStatus === "refunded";
  const isOrderClosed =
    order?.status === "cancelled" ||
    order?.status === "refunded" ||
    order?.status === "delivered" ||
    order?.status === "shipped" ||
    order?.status === "confirmed";
  const isFailed = payment.status === "failed" || order?.paymentStatus === "failed";
  const canPay =
    !isPaid &&
    !isRefunded &&
    payment.method === "sandbox" &&
    payment.status === "pending" &&
    (!order || (order.status === "pending" && order.paymentStatus !== "paid"));

  const complete = async (outcome: "success" | "failed") => {
    setActionError(null);
    setBusy(outcome);
    try {
      const res = await apiFetch<{
        success: boolean;
        message?: string;
        data: { orderId: string; orderStatus: string };
      }>("/api/payments/sandbox/complete", {
        method: "POST",
        auth: true,
        body: { paymentId: String(payment.id), outcome },
      });
      const orderId = res.data?.orderId ?? String(payment.orderId);
      if (outcome === "success") {
        toast.success("Payment successful — your order is confirmed");
        router.push(`/payment/success?orderId=${encodeURIComponent(orderId)}`);
      } else {
        toast.message("Payment marked as failed");
        router.push(
          `/payment/cancel?orderId=${encodeURIComponent(orderId)}&reason=payment_failed`,
        );
      }
    } catch (err) {
      const message = errorMessage(err);
      setActionError(message);
      toast.error(message);
      setBusy(null);
      reloadPayments();
      reloadOrder();
    }
  };

  const methodInfo =
    payment.method === "sandbox"
      ? { icon: FlaskConical, label: "Sandbox test gateway (simulated)" }
      : payment.method === "stripe"
        ? { icon: CreditCard, label: "Online card payment (Stripe Checkout)" }
        : payment.method === "cod"
          ? { icon: CreditCard, label: "Cash on Delivery" }
          : { icon: CreditCard, label: payment.method };

  return (
    <DemoShell>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">
            <FlaskConical className="size-3.5" /> Bechedaw sandbox gateway
          </span>
          <h1 className="display-title mt-2 text-3xl sm:text-4xl">Complete your payment</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            This is a safe demo gateway that behaves like a real payment page. The server
            verifies the amount and marks your order paid only after you simulate success.
          </p>
        </div>
        <ButtonLink
          href="/dashboard/user/orders"
          variant="outline"
          className="h-10 shrink-0 rounded-full px-5"
        >
          <ArrowLeft className="size-4" /> My orders
        </ButtonLink>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        {/* Gateway card */}
        <section className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-[0_24px_60px_-40px_oklch(0.3_0.06_168/45%)]">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-primary px-5 py-4 text-primary-foreground sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-white/10 text-brand-saffron">
                <LockKeyhole className="size-5" />
              </span>
              <div>
                <p className="font-heading text-base font-semibold leading-tight">
                  Bechedaw Secure Pay
                </p>
                <p className="text-xs text-primary-foreground/70">
                  Paying {order?.seller?.businessName || order?.seller?.name || "Bechedaw seller"}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-saffron px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-ink">
              <FlaskConical className="size-3.5" /> Test mode
            </span>
          </header>

          <div className="space-y-5 px-5 py-6 sm:px-6">
            <div className="rounded-2xl border border-border/70 bg-background/60 p-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Amount payable
              </p>
              <p className="mt-1 font-heading text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
                {formatPrice(payment.amount)}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Amount is set by the server from your order — never from this page.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <StatusBadge value={payment.status} />
                {order && <StatusBadge value={order.status} />}
                {order && <StatusBadge value={order.paymentStatus} />}
              </div>
            </div>

            <dl className="grid gap-3 rounded-2xl border border-border/70 bg-card p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Transaction ID
                </dt>
                <dd className="mt-0.5 break-all font-mono text-xs font-semibold">
                  {payment.transactionId}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Order reference
                </dt>
                <dd className="mt-0.5 font-mono text-xs font-semibold">
                  #{String(payment.orderId).slice(-8).toUpperCase()}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Payment method
                </dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold capitalize">
                  <methodInfo.icon className="size-3.5 text-primary" /> {methodInfo.label}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Initiated on
                </dt>
                <dd className="mt-0.5 text-xs font-semibold">
                  {formatDateTime(payment.createdAt)}
                </dd>
              </div>
            </dl>

            {actionError && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
              >
                {actionError}
              </div>
            )}

            {isPaid ? (
              <div className="space-y-4 rounded-2xl border border-emerald-600/25 bg-emerald-600/8 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-900">
                      This payment is already complete
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
                      Your order is confirmed and the seller has been notified. No further
                      action is needed on this page.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <ButtonLink
                    href={`/payment/success?orderId=${encodeURIComponent(String(payment.orderId))}`}
                    className="h-10 rounded-full px-5 font-semibold"
                  >
                    View payment confirmation
                  </ButtonLink>
                  <ButtonLink
                    href="/listings"
                    variant="outline"
                    className="h-10 rounded-full px-5"
                  >
                    Continue shopping
                  </ButtonLink>
                </div>
              </div>
            ) : isRefunded || isOrderClosed ? (
              <div className="space-y-4 rounded-2xl border border-border/80 bg-secondary/60 p-5">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-semibold">
                      {isRefunded
                        ? "This payment was refunded"
                        : order?.status === "cancelled"
                          ? "This order was cancelled"
                          : "This payment can no longer be completed"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {isRefunded
                        ? "The amount has been returned through the original payment method."
                        : "The order is no longer awaiting payment. Head to your orders to see its latest status or start a fresh checkout."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <ButtonLink
                    href="/dashboard/user/orders"
                    className="h-10 rounded-full px-5 font-semibold"
                  >
                    View my orders
                  </ButtonLink>
                  <ButtonLink href="/listings" variant="outline" className="h-10 rounded-full px-5">
                    Browse listings
                  </ButtonLink>
                </div>
              </div>
            ) : isFailed ? (
              <div className="space-y-4 rounded-2xl border border-destructive/25 bg-destructive/5 p-5">
                <div className="flex items-start gap-3">
                  <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
                  <div>
                    <p className="text-sm font-semibold text-destructive">
                      This payment attempt failed
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      No money was charged. You can retry checkout to generate a fresh
                      payment attempt for this item.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {order?.listing?.id && order.status === "pending" && (
                    <ButtonLink
                      href={`/checkout/${order.listingId}`}
                      className="h-10 rounded-full px-5 font-semibold"
                    >
                      Retry payment
                    </ButtonLink>
                  )}
                  <ButtonLink
                    href="/dashboard/user/orders"
                    variant="outline"
                    className="h-10 rounded-full px-5"
                  >
                    View my orders
                  </ButtonLink>
                </div>
              </div>
            ) : payment.method !== "sandbox" ? (
              <div className="space-y-4 rounded-2xl border border-border/80 bg-secondary/60 p-5">
                <p className="text-sm font-semibold">
                  This payment was created with {payment.method === "stripe" ? "Stripe" : payment.method}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  The sandbox demo page can only complete sandbox payments. Continue from
                  your orders page to finish a real gateway payment.
                </p>
                <ButtonLink
                  href="/dashboard/user/orders"
                  className="h-10 rounded-full px-5 font-semibold"
                >
                  View my orders
                </ButtonLink>
              </div>
            ) : canPay ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Simulate a payment outcome
                </p>
                <Button
                  disabled={busy !== null || orderLoading}
                  className="h-12 w-full rounded-2xl text-base font-semibold"
                  onClick={() => void complete("success")}
                >
                  {busy === "success" ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Confirming payment…
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="size-5" /> Pay {formatPrice(payment.amount)} — simulate success
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  disabled={busy !== null || orderLoading}
                  className="h-11 w-full rounded-2xl border-destructive/30 font-semibold text-destructive hover:bg-destructive/8 hover:text-destructive"
                  onClick={() => void complete("failed")}
                >
                  {busy === "failed" ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Recording failure…
                    </>
                  ) : (
                    <>
                      <XCircle className="size-4.5" /> Simulate a failed payment
                    </>
                  )}
                </Button>
                <p className="flex items-start gap-2 rounded-xl bg-secondary/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                  <FlaskConical className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  Sandbox mode — no real money moves. A failed payment leaves the order
                  pending so you can retry, while success marks the item sold and confirms
                  the order.
                </p>
              </div>
            ) : orderLoading ? (
              <div className="h-24 animate-pulse rounded-2xl bg-secondary" />
            ) : orderError ? (
              <ErrorState message={orderError} onRetry={reloadOrder} />
            ) : (
              <div className="rounded-2xl border border-border/80 bg-secondary/60 p-5 text-sm text-muted-foreground">
                We couldn&apos;t determine whether this payment can still be completed.
                Please check your orders for the latest status.
                <div className="mt-3">
                  <ButtonLink href="/dashboard/user/orders" className="h-10 rounded-full px-5">
                    View my orders
                  </ButtonLink>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Order summary */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
              <Package className="size-4.5 text-primary" /> Order summary
            </h2>

            {order || orderLoading ? (
              <>
                <div className="mt-4 flex gap-4">
                  <div className="block h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-secondary">
                    {order ? (
                      <SafeImage src={order.listing?.image} alt={title} />
                    ) : (
                      <div className="h-full w-full animate-pulse bg-secondary" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="font-heading text-base font-semibold leading-snug">
                      {order ? title : <span className="block h-5 w-3/4 animate-pulse rounded bg-secondary" />}
                    </p>
                    {order ? (
                      <>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge value={order.status} />
                          <StatusBadge value={order.paymentStatus} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Placed {formatDateTime(order.createdAt)}
                        </p>
                      </>
                    ) : (
                      <span className="block h-4 w-1/2 animate-pulse rounded bg-secondary" />
                    )}
                  </div>
                </div>

                {order && (
                  <>
                    <dl className="mt-4 space-y-2.5 border-t border-border/70 pt-4 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-muted-foreground">Item total</dt>
                        <dd className="font-medium tabular-nums">
                          {formatPrice(order.amount)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-muted-foreground">Payment status</dt>
                        <dd>
                          <StatusBadge value={order.paymentStatus} />
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 space-y-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                      <p className="flex items-start gap-2">
                        <Store className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>
                          Seller:{" "}
                          <span className="font-semibold text-foreground">
                            {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}
                          </span>
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>
                          Ship to:{" "}
                          <span className="font-medium text-foreground/80">
                            {order.shippingAddress}
                          </span>
                        </span>
                      </p>
                    </div>
                  </>
                )}
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Order details aren&apos;t available right now. Your payment record is still
                safe — check your orders page for the latest status.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
              <Smartphone className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                In production this page is replaced by{" "}
                <span className="font-semibold text-foreground">Stripe Checkout</span> with
                cards, UPI and netbanking. When <code className="rounded bg-secondary px-1">STRIPE_SECRET_KEY</code>{" "}
                is set on the server, real Stripe sessions are created automatically.
              </p>
            </div>
          </section>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <BadgeCheck className="size-3.5 text-primary" /> Verified by server-side
            signature &amp; status checks
          </div>
        </aside>
      </div>
    </DemoShell>
  );
}

function DemoView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuth();
  const paymentId = searchParams.get("paymentId") ?? "";
  const currentPath = `/payment/demo${paymentId ? `?paymentId=${encodeURIComponent(paymentId)}` : ""}`;

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(currentPath)}`);
    }
  }, [isPending, isAuthenticated, router, currentPath]);

  if (isPending || !isAuthenticated || !user) {
    return <DemoSkeleton />;
  }

  return <DemoContent key={`${user.id}:${paymentId}`} paymentId={paymentId} />;
}

export default function PaymentDemoPage() {
  return (
    <Suspense fallback={<DemoSkeleton />}>
      <DemoView />
    </Suspense>
  );
}
