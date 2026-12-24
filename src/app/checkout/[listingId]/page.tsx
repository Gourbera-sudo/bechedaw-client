"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Check,
  CreditCard,
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { EmptyState, ErrorState } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatPrice } from "@/lib/api";
import type { AppUser, Listing, Order } from "@/lib/types";
import { cn } from "@/lib/utils";

interface InitiateResponse {
  orderId: string;
  paymentId: string;
  transactionId: string;
  provider: "stripe" | "sandbox";
  checkoutUrl: string;
}

const STEPS = [
  { label: "Shipping", icon: MapPin },
  { label: "Payment", icon: CreditCard },
  { label: "Confirmed", icon: BadgeCheck },
];

function CheckoutSkeleton() {
  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="h-16 animate-pulse rounded-2xl bg-secondary" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <div className="h-56 animate-pulse rounded-3xl border border-border/80 bg-card" />
            <div className="h-64 animate-pulse rounded-3xl border border-border/80 bg-card" />
          </div>
          <div className="h-96 animate-pulse rounded-3xl border border-border/80 bg-card" />
        </div>
      </div>
    </div>
  );
}

function StepIndicator() {
  return (
    <ol className="flex items-center gap-2 sm:gap-3" aria-label="Checkout progress">
      {STEPS.map((step, index) => (
        <li key={step.label} className="flex flex-1 items-center gap-2 sm:gap-3">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
              index === 0
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground",
            )}
          >
            {index === 0 ? <step.icon className="size-4" /> : index + 1}
          </span>
          <span
            className={cn(
              "text-xs font-semibold sm:text-sm",
              index === 0 ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {step.label}
          </span>
          {index < STEPS.length - 1 && (
            <span className="h-px flex-1 bg-border" aria-hidden />
          )}
        </li>
      ))}
    </ol>
  );
}

function CheckoutContent({
  listingId,
  user,
}: {
  listingId: string;
  user: AppUser;
}) {
  const router = useRouter();
  const {
    data: listing,
    loading,
    error,
    reload,
  } = useApi<Listing | null>(
    listingId ? `/api/listings/${encodeURIComponent(listingId)}` : null,
    null,
    true,
  );
  const [address, setAddress] = useState(user.address ?? "");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (loading) return <CheckoutSkeleton />;

  if (error || !listing) {
    return (
      <div className="page-shell py-16">
        <ErrorState
          message={
            error ??
            "We couldn't find that listing. It may have been sold or removed."
          }
          onRetry={reload}
        />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/listings" variant="outline" className="h-11 rounded-full px-5">
            <ArrowLeft className="size-4" /> Browse listings
          </ButtonLink>
          <ButtonLink href="/dashboard/user/orders" className="h-11 rounded-full px-5">
            <Package className="size-4" /> My orders
          </ButtonLink>
        </div>
      </div>
    );
  }

  const isOwner = listing.sellerId === user.id;
  const sellerName =
    listing.seller?.businessName || listing.seller?.name || "Bechedaw seller";
  const cover = listing.images?.[0];

  if (isOwner) {
    return (
      <div className="page-shell py-16">
        <EmptyState
          icon={Store}
          title="This is your own listing"
          description="You can't buy an item you're selling. Share it with buyers or manage it from your seller dashboard."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/dashboard/seller/listings" className="h-10 rounded-full px-5">
                Manage my listings
              </ButtonLink>
              <ButtonLink href="/listings" variant="outline" className="h-10 rounded-full px-5">
                Browse other listings
              </ButtonLink>
            </div>
          }
        />
      </div>
    );
  }

  if (listing.status !== "approved") {
    const sold = listing.status === "sold";
    return (
      <div className="page-shell py-16">
        <EmptyState
          icon={ShoppingBag}
          title={sold ? "This item has already been sold" : "This listing isn't available"}
          description={
            sold
              ? "Someone else snapped this one up. Plenty of other pre-loved finds are waiting for a new home."
              : "This listing isn't approved for sale right now. Explore other great finds instead."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/listings" className="h-10 rounded-full px-5">
                Explore listings
              </ButtonLink>
              {listing.categoryId && (
                <ButtonLink
                  href={`/listings?category=${listing.categoryId}`}
                  variant="outline"
                  className="h-10 rounded-full px-5"
                >
                  Similar items
                </ButtonLink>
              )}
            </div>
          }
        />
      </div>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const trimmed = address.trim();
    if (trimmed.length < 10) {
      setSubmitError(
        "Please enter your full delivery address (house/flat, street, city, PIN code) — at least 10 characters.",
      );
      return;
    }
    setSubmitting(true);
    try {
      const orderRes = await apiFetch<{ success: boolean; data: Order }>(
        "/api/orders",
        {
          method: "POST",
          auth: true,
          body: {
            listingId: listing.id,
            shippingAddress: trimmed,
            paymentMethod,
          },
        },
      );

      if (paymentMethod === "cod") {
        toast.success("Order placed with Cash on Delivery");
        router.push(
          `/payment/success?orderId=${encodeURIComponent(orderRes.data.id)}`,
        );
        return;
      }

      const payRes = await apiFetch<{ success: boolean; data: InitiateResponse }>(
        "/api/payments/initiate",
        {
          method: "POST",
          auth: true,
          body: { orderId: orderRes.data.id },
        },
      );
      const payment = payRes.data;
      toast.success("Order reserved — complete payment to confirm it");

      if (payment.provider === "stripe") {
        window.location.href = payment.checkoutUrl;
        return;
      }
      const target = new URL(payment.checkoutUrl, window.location.origin);
      if (target.origin === window.location.origin) {
        router.push(`${target.pathname}${target.search}`);
      } else {
        window.location.href = payment.checkoutUrl;
      }
    } catch (err) {
      setSubmitError(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4">
          <Link
            href={`/listings/${listing.id}`}
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Back to listing
          </Link>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">
                <LockKeyhole className="size-3.5" /> Secure checkout
              </span>
              <h1 className="display-title mt-2 text-3xl sm:text-4xl">Checkout</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Confirm your delivery address, then pay through Bechedaw&apos;s verified
                gateway to lock in your item.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3.5 shadow-sm sm:px-5">
            <StepIndicator />
          </div>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]"
        >
          <div className="space-y-5">
            {/* Item summary */}
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight">
                <Package className="size-4.5 text-primary" /> Item you&apos;re buying
              </h2>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row">
                <Link
                  href={`/listings/${listing.id}`}
                  className="block h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-secondary sm:w-40"
                >
                  <SafeImage src={cover} alt={listing.title} />
                </Link>
                <div className="min-w-0 flex-1 space-y-2">
                  <Link
                    href={`/listings/${listing.id}`}
                    className="font-heading text-lg font-semibold leading-snug hover:text-primary"
                  >
                    {listing.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={listing.condition} />
                    {listing.category?.name && (
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {listing.category.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" /> {listing.location}
                    </span>
                  </div>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <Store className="size-3.5 text-primary" /> Sold by{" "}
                    <span className="font-semibold text-foreground">{sellerName}</span>
                    {listing.seller?.rating ? (
                      <span>
                        · {listing.seller.rating.toFixed(1)}★ (
                        {listing.seller.reviewCount ?? 0} review
                        {(listing.seller.reviewCount ?? 0) === 1 ? "" : "s"})
                      </span>
                    ) : null}
                  </p>
                  <p className="pt-1 font-heading text-xl font-semibold text-primary">
                    {formatPrice(listing.price)}
                  </p>
                </div>
              </div>
            </section>

            {/* Shipping address */}
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
                  <Truck className="size-4.5" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-semibold tracking-tight">
                    Delivery address
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    The seller ships to this address after your order is confirmed.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="grid gap-3 rounded-2xl border border-border/70 bg-background/60 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Recipient
                    </p>
                    <p className="mt-0.5 font-semibold">{user.name}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Contact
                    </p>
                    <p className="mt-0.5 truncate text-muted-foreground">
                      {user.email}
                      {user.phone ? ` · ${user.phone}` : ""}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shipping-address">Full shipping address</Label>
                  <Textarea
                    id="shipping-address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="House / flat no., building, street, area, city, state, PIN code"
                    rows={4}
                    maxLength={400}
                    disabled={submitting}
                    className="rounded-xl bg-background"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>
                      Include your PIN code and a landmark so the seller can ship
                      accurately.
                    </span>
                    <span className="tabular-nums">{address.trim().length}/10 min</span>
                  </div>
                </div>

                <p className="flex items-start gap-2 rounded-xl bg-secondary/70 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  Your address is shared only with the seller for this order. You can
                  update it from your profile for future orders.
                </p>
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
                  <CreditCard className="size-4.5" />
                </span>
                <div>
                  <h2 className="font-heading text-lg font-semibold tracking-tight">
                    Payment method
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Pay online by card, UPI or netbanking, or pay cash when your
                    order is delivered.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  disabled={submitting}
                  aria-pressed={paymentMethod === "online"}
                  className={cn(
                    "relative rounded-2xl border p-4 text-left transition-colors",
                    paymentMethod === "online"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border/80 bg-background/60 hover:border-primary/40",
                  )}
                >
                  <span className="flex items-center gap-2 font-heading text-base font-semibold">
                    <CreditCard className="size-4.5 text-primary" />
                    Online payment
                    {paymentMethod === "online" && (
                      <Check className="ml-auto size-4 text-primary" />
                    )}
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-muted-foreground">
                    Debit/credit card, UPI or netbanking through our secure payment
                    gateway. Your order is confirmed as soon as payment succeeds.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  disabled={submitting}
                  aria-pressed={paymentMethod === "cod"}
                  className={cn(
                    "relative rounded-2xl border p-4 text-left transition-colors",
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border/80 bg-background/60 hover:border-primary/40",
                  )}
                >
                  <span className="flex items-center gap-2 font-heading text-base font-semibold">
                    <Banknote className="size-4.5 text-primary" />
                    Cash on Delivery
                    {paymentMethod === "cod" && (
                      <Check className="ml-auto size-4 text-primary" />
                    )}
                  </span>
                  <span className="mt-2 block text-xs leading-relaxed text-muted-foreground">
                    Pay {formatPrice(listing.price)} in cash when the seller
                    delivers your item. No online payment is needed now.
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* Order summary */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <section className="rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6">
              <h2 className="font-heading text-lg font-semibold tracking-tight">
                Order summary
              </h2>

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 space-y-2 rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
                >
                  <p>{submitError}</p>
                  <Link
                    href="/dashboard/user/orders"
                    className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2"
                  >
                    View my orders <ArrowLeft className="size-3 rotate-180" />
                  </Link>
                </div>
              )}

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Item price</dt>
                  <dd className="font-medium tabular-nums">
                    {formatPrice(listing.price)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Buyer protection</dt>
                  <dd className="font-medium text-emerald-700">Free</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd className="font-medium">Arranged by seller</dd>
                </div>
                <div className="border-t border-dashed border-border pt-3">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-heading text-base font-semibold">Total payable</dt>
                    <dd className="font-heading text-2xl font-semibold text-primary tabular-nums">
                      {formatPrice(listing.price)}
                    </dd>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {paymentMethod === "cod"
                      ? `Pay ${formatPrice(listing.price)} in cash when your item is delivered. Prices are in Indian Rupees (INR).`
                      : "Prices are in Indian Rupees (INR). The amount is verified on our server before payment."}
                  </p>
                </div>
              </dl>

              <Button
                type="submit"
                disabled={submitting}
                className="mt-5 h-12 w-full rounded-full text-base font-semibold"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4.5 animate-spin" />
                    {paymentMethod === "cod"
                      ? "Placing your order…"
                      : "Reserving your item…"}
                  </>
                ) : (
                  <>
                    {paymentMethod === "cod" ? (
                      <>
                        <Banknote className="size-4.5" /> Place order — Cash on Delivery
                      </>
                    ) : (
                      <>
                        <LockKeyhole className="size-4.5" /> Continue to payment
                      </>
                    )}
                  </>
                )}
              </Button>

              <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                {(paymentMethod === "cod"
                  ? [
                      "Your order is confirmed immediately and the seller is notified.",
                      "The item is reserved for you when the order is placed.",
                      "Pay the exact amount in cash when your item is delivered.",
                    ]
                  : [
                      "Your order is reserved while you complete payment.",
                      "Item is marked sold only after payment succeeds.",
                      "If payment fails, you can retry from your orders.",
                    ]
                ).map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <Wallet className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>
                  Online payments are processed by an encrypted gateway and Bechedaw
                  never stores your card or UPI details. With Cash on Delivery, you
                  pay in cash when your item arrives.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

function CheckoutView() {
  const params = useParams<{ listingId: string }>();
  const router = useRouter();
  const { user, isPending, isAuthenticated } = useAuth();
  const listingId = params?.listingId ?? "";
  const loginHref = `/login?next=${encodeURIComponent(`/checkout/${listingId}`)}`;

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.replace(loginHref);
    }
  }, [isPending, isAuthenticated, router, loginHref]);

  if (isPending || !isAuthenticated || !user) {
    return <CheckoutSkeleton />;
  }

  return <CheckoutContent key={user.id} listingId={listingId} user={user} />;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutView />
    </Suspense>
  );
}
