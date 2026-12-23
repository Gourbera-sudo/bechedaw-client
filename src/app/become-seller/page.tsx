"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Camera,
  CheckCircle2,
  Clock,
  IndianRupee,
  MessageSquareQuote,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: Store,
    title: "Apply in minutes",
    text: "Tell us your shop name, what you sell and share an Aadhaar / PAN / business document for verification. No listing fees to apply.",
  },
  {
    icon: ShieldCheck,
    title: "Admin verification",
    text: "Our team reviews every application by hand, usually within 1–2 business days, so buyers know sellers are real people.",
  },
  {
    icon: Camera,
    title: "List with clear photos",
    text: "Add 1–5 photos, an honest description, condition and a fair rupee price. Each listing is checked by a moderator before going live.",
  },
  {
    icon: IndianRupee,
    title: "Get paid securely",
    text: "Buyers pay through Bechedaw's verified payment gateway. You'll see paid orders in your dashboard and ship them with confidence.",
  },
];

const BENEFITS = [
  {
    icon: Users,
    title: "Reach local buyers",
    text: "Your listings are discovered by buyers across India searching by category, city, condition and price.",
  },
  {
    icon: BadgeCheck,
    title: "Trust by design",
    text: "Seller badges and verified-buyer reviews help you stand out from anonymous classifieds and social media groups.",
  },
  {
    icon: Truck,
    title: "Simple order flow",
    text: "Every paid order arrives with the buyer's shipping address. Mark it shipped, the buyer confirms delivery — done.",
  },
  {
    icon: PackageCheck,
    title: "Seller dashboard",
    text: "Track revenue, views, listing status and pending shipments in one place, with monthly trends at a glance.",
  },
];

const FAQS = [
  {
    q: "Who can sell on Bechedaw?",
    a: "Any registered member can apply. We approve sellers who provide accurate shop details and a clear verification document. Admin accounts already have full access.",
  },
  {
    q: "What can I sell?",
    a: "Pre-loved and surplus goods such as books, electronics, furniture, fashion, home décor, sports gear and refurbished items. Counterfeits, stolen goods, weapons, medicines and anything illegal are not allowed.",
  },
  {
    q: "How long does approval take?",
    a: "Most applications are reviewed within one to two business days. You'll receive a notification in the app and by email once a decision is made.",
  },
  {
    q: "What if my application is rejected?",
    a: "You'll stay a buyer account and can update your details, fix whatever was flagged and resubmit as many times as you need.",
  },
  {
    q: "How do I get paid?",
    a: "Buyers pay through the platform's secure gateway. Once an order is paid and confirmed, you ship the item using the address in your seller dashboard. Payout details are coordinated by our seller support team.",
  },
  {
    q: "Can I sell as an individual, not a business?",
    a: "Yes. Use your own name or a small shop name as the business name and describe what you sell. Many Bechedaw sellers are individuals decluttering their homes.",
  },
];

interface CtaConfig {
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  note?: string;
  status?: string;
}

function buildCta(
  user: ReturnType<typeof useAuth>["user"],
  isAuthenticated: boolean,
): CtaConfig {
  if (!isAuthenticated || !user) {
    return {
      primary: { href: "/register?role=sell", label: "Register as a seller" },
      secondary: {
        href: "/login?next=/dashboard/user/become-seller",
        label: "I already have an account",
      },
      note: "Buying only? You can register as a buyer and apply to sell anytime from your dashboard.",
    };
  }
  if (user.role === "admin") {
    return {
      primary: { href: "/dashboard/admin", label: "Open admin console" },
      note: "Admin accounts can review seller applications and moderate listings right away.",
    };
  }
  if (user.role === "seller") {
    if (user.sellerStatus === "approved") {
      return {
        primary: { href: "/dashboard/seller", label: "Open seller dashboard" },
        secondary: { href: "/dashboard/seller/listings/create", label: "Create a listing" },
        status: "approved",
        note: user.isSuspended
          ? "Your seller account is currently suspended. Contact support if you think this is a mistake."
          : "You're an approved seller — your listing tools are ready.",
      };
    }
    return {
      primary: { href: "/dashboard/seller", label: "View application status" },
      secondary: { href: "/dashboard/seller/purchases", label: "My purchases" },
      status: user.sellerStatus ?? "pending",
      note:
        user.sellerStatus === "rejected"
          ? "Your application wasn't approved this time. Visit your dashboard to review and resubmit."
          : "Your seller application is with our admin team. Seller tools unlock as soon as it's approved.",
    };
  }
  if (user.sellerStatus === "pending") {
    return {
      primary: {
        href: "/dashboard/user/become-seller",
        label: "View application status",
      },
      secondary: { href: "/dashboard/user/orders", label: "My orders" },
      status: "pending",
      note: "Your seller application is being reviewed. We'll notify you once a decision is made.",
    };
  }
  if (user.sellerStatus === "rejected") {
    return {
      primary: {
        href: "/dashboard/user/become-seller",
        label: "Update & resubmit application",
      },
      secondary: { href: "/listings", label: "Browse listings" },
      status: "rejected",
      note: "Your previous application wasn't approved. You can edit your details and apply again.",
    };
  }
  return {
    primary: {
      href: "/dashboard/user/become-seller",
      label: "Start your seller application",
    },
    secondary: { href: "/dashboard/user/orders", label: "Go to my dashboard" },
    note: "You're signed in as a buyer. Submit your application from your dashboard — it only takes a couple of minutes.",
  };
}

export default function BecomeSellerPage() {
  const { user, isAuthenticated, isPending } = useAuth();
  const cta = buildCta(user, isAuthenticated);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(38rem 24rem at 88% 0%, oklch(0.8 0.145 74 / 20%), transparent 62%), radial-gradient(30rem 22rem at 0% 100%, oklch(0.36 0.07 168 / 12%), transparent 60%)",
          }}
        />
        <div className="page-shell grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-5">
            <span className="eyebrow">
              <Store className="size-3.5" /> Sell on Bechedaw
            </span>
            <h1 className="display-title max-w-2xl">
              Turn things you&apos;ve outgrown into someone&apos;s best find.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Join verified sellers across India listing pre-loved books, gadgets, furniture
              and more. We handle discovery, secure payments and order tracking — you focus
              on finding great homes for good things.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={cta.primary.href} className="h-12 rounded-full px-6 font-semibold">
                {cta.primary.label} <ArrowRight className="size-4" />
              </ButtonLink>
              {cta.secondary && (
                <ButtonLink
                  href={cta.secondary.href}
                  variant="outline"
                  className="h-12 rounded-full border-primary/25 px-6 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {cta.secondary.label}
                </ButtonLink>
              )}
            </div>
            {!isPending && (
              <div
                className={cn(
                  "flex max-w-xl items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed",
                  cta.status === "rejected"
                    ? "border-destructive/25 bg-destructive/5 text-foreground"
                    : cta.status === "pending"
                      ? "border-brand-saffron/40 bg-brand-saffron/10 text-foreground"
                      : "border-border/80 bg-card text-muted-foreground",
                )}
              >
                {cta.status === "pending" ? (
                  <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                ) : cta.status === "approved" ? (
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                ) : (
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                )}
                <span className="flex flex-wrap items-center gap-2">
                  {cta.status && (
                    <StatusBadge
                      value={cta.status}
                      className="shrink-0"
                    />
                  )}
                  {cta.note}
                </span>
              </div>
            )}
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {[
                "No listing fee",
                "Admin-verified buyers & sellers",
                "Rupee payments with order protection",
              ].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-primary" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="h-72 overflow-hidden rounded-[1.75rem] border border-border/70 bg-secondary shadow-[0_24px_60px_-32px_oklch(0.3_0.06_168/55%)]">
              <SafeImage
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80"
                alt="A seller packing a pre-loved item for a buyer"
              />
            </div>
            <div className="absolute -bottom-6 -left-4 w-60 rounded-2xl border border-border/80 bg-card p-4 shadow-xl sm:-left-8">
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600/12 text-emerald-700">
                  <Banknote className="size-4.5" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Paid order
                  </p>
                  <p className="font-heading text-lg font-semibold text-primary">₹12,500</p>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Buyer paid securely. Shipping address is ready in your dashboard.
              </p>
            </div>
            <div className="absolute -right-3 -top-4 flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-2 text-xs font-semibold shadow-lg sm:-right-6">
              <BadgeCheck className="size-4 text-primary" /> Approved seller
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="page-shell section-space">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How it works</span>
          <h2 className="display-title mt-3">From application to first sale in four steps</h2>
          <p className="mt-3 text-muted-foreground">
            Bechedaw is a moderated marketplace — every seller and listing is checked so
            buyers can shop with confidence.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <step.icon className="size-5" />
                </span>
                <span className="font-heading text-3xl font-semibold text-primary/15">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits + requirements */}
      <section className="section-space border-y border-border/70 bg-card/45">
        <div className="page-shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <span className="eyebrow">Why sell here</span>
            <h2 className="display-title mt-3">Built for trust, not just listings</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Selling online in India shouldn&apos;t mean haggling in noisy groups or chasing
              payments. Bechedaw gives your shop structure and credibility.
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {BENEFITS.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-saffron/25 text-brand-ink">
                    <benefit.icon className="size-4.5" />
                  </span>
                  <h3 className="mt-3.5 font-heading text-base font-semibold">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {benefit.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-sm">
              <h3 className="flex items-center gap-2 font-heading text-xl font-semibold">
                <BadgeCheck className="size-5 text-primary" /> What you&apos;ll need to apply
              </h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {[
                  "A shop or business name buyers will recognise",
                  "A short note on what you plan to sell",
                  "An Aadhaar, PAN or business registration document — upload an image or paste a secure link",
                  "A few clear photos and honest descriptions ready for your first listing",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded-2xl bg-secondary/70 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mr-1.5 inline size-4 text-primary" />
                Documents are used only to verify your identity. Never share OTPs, passwords
                or bank credentials with anyone — including our support team.
              </div>
            </div>

            <div className="rounded-3xl bg-primary p-6 text-primary-foreground shadow-[0_24px_60px_-36px_oklch(0.3_0.06_168/90%)]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-saffron">
                <Sparkles className="size-3.5" /> Seller checklist
              </span>
              <h3 className="mt-3 font-heading text-xl font-semibold leading-snug">
                List it like you&apos;d describe it to a friend.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
                Honest condition, real photos, and a fair price sell faster. Listings that
                are clear and accurate also get approved quicker.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Pre-owned", "Refurbished", "Like new", "New with tags"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="page-shell section-space">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <MessageSquareQuote className="size-3.5" /> Seller questions
          </span>
          <h2 className="display-title mt-3">Everything you might be wondering</h2>
        </div>
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-heading text-base font-semibold">
                {faq.q}
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Still have questions?{" "}
          <Link href="/contact" className="font-semibold text-primary hover:underline">
            Talk to our seller support team
          </Link>
          .
        </p>
      </section>

      {/* CTA */}
      <section className="page-shell pb-16 sm:pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground shadow-[0_30px_70px_-40px_oklch(0.3_0.06_168/90%)] sm:px-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-brand-saffron/25 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-heading text-3xl font-semibold leading-tight">
                Ready to open your Bechedaw shop?
              </h2>
              <p className="text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                {!isAuthenticated
                  ? "Create a seller account, submit your application and start listing once approved."
                  : "Continue from where you left off in your dashboard."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={cta.primary.href}
                className="h-12 rounded-full bg-brand-saffron px-6 font-semibold text-brand-ink hover:bg-brand-saffron/90"
              >
                {cta.primary.label} <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink
                href="/contact"
                variant="outline"
                className="h-12 rounded-full border-white/25 bg-transparent px-6 font-semibold text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
              >
                Talk to us
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
