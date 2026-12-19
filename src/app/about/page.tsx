import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Bechedaw.com is building a trusted, community-first marketplace for pre-owned goods across Bangladesh.",
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Trust comes first",
    description:
      "Sellers are approved by admins, every listing is moderated, and payments are verified on our server before an order is confirmed.",
  },
  {
    icon: Users,
    title: "Community over clutter",
    description:
      "We're inspired by neighbourhood bazaars — real people, fair prices and honest conversations, just organised and searchable.",
  },
  {
    icon: Leaf,
    title: "Thoughtful circularity",
    description:
      "Every pre-loved item that changes hands keeps useful things in use for longer and keeps waste out of landfills.",
  },
  {
    icon: HeartHandshake,
    title: "Accountable by design",
    description:
      "Reviews can only be left by buyers after delivery, so ratings reflect real transactions and help everyone shop with confidence.",
  },
];

const TRUST_STEPS = [
  {
    icon: BadgeCheck,
    title: "Seller approval",
    description:
      "Anyone can apply to sell. Our admin team reviews each application before a seller can publish listings.",
  },
  {
    icon: ShieldCheck,
    title: "Listing moderation",
    description:
      "New and edited listings enter a review queue. Only approved listings appear in search and category pages.",
  },
  {
    icon: Sparkles,
    title: "Smart discovery",
    description:
      "Advanced filters, sorting, pagination and an AI shopping assistant help buyers find the right item quickly.",
  },
  {
    icon: Star,
    title: "Honest feedback",
    description:
      "Only buyers with delivered orders can post one review per order, keeping seller ratings meaningful.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(36rem 22rem at 90% 0%, oklch(0.8 0.145 74 / 18%), transparent 60%), radial-gradient(30rem 22rem at 0% 100%, oklch(0.36 0.07 168 / 11%), transparent 60%)",
          }}
        />
        <div className="page-shell grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-5">
            <span className="eyebrow">
              <Leaf className="size-3.5" /> Our story
            </span>
            <h1 className="display-title max-w-2xl">
              A calmer way to buy and sell pre-loved goods.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bechedaw.com started with a simple observation: social media buy-and-sell
              groups are full of great finds, but they&apos;re chaotic, hard to search and
              easy to get burned by. We set out to keep the warmth of a community bazaar
              while adding structure, moderation and secure payments.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/listings" className="h-12 rounded-full px-6 font-semibold">
                Explore listings <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink
                href="/become-seller"
                variant="outline"
                className="h-12 rounded-full border-primary/25 px-6 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
              >
                Become a seller
              </ButtonLink>
            </div>
          </div>

          <div className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
            <div className="col-span-2 h-56 overflow-hidden rounded-[1.75rem] border border-border/70 bg-secondary shadow-[0_24px_60px_-32px_oklch(0.3_0.06_168/55%)]">
              <SafeImage
                src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&w=1000&q=80"
                alt="A friendly handshake at a local market"
              />
            </div>
            <div className="h-44 overflow-hidden rounded-[1.5rem] border border-border/70 bg-secondary shadow-lg">
              <SafeImage
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80"
                alt="A curated pre-loved shop shelf"
              />
            </div>
            <div className="flex h-44 flex-col justify-center rounded-[1.5rem] bg-primary p-5 text-primary-foreground shadow-lg">
              <p className="font-heading text-4xl font-semibold text-brand-saffron">৳</p>
              <p className="mt-2 text-sm font-medium leading-snug">
                Fair, transparent prices set by real sellers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border/70 bg-card/40">
        <div className="page-shell grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: "100%", label: "Listings moderated before going live" },
            { value: "1 : 1", label: "One verified review per delivered order" },
            { value: "Server-side", label: "Payment amounts and status verification" },
            { value: "3 roles", label: "Buyers, sellers and admins with clear permissions" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <span className="font-heading text-3xl font-semibold text-primary">
                {stat.value}
              </span>
              <span className="text-sm leading-snug text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="page-shell section-space">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="space-y-3 lg:sticky lg:top-28">
            <span className="eyebrow">What we believe</span>
            <h2 className="display-title">Good things deserve a second chapter.</h2>
            <p className="text-muted-foreground">
              Whether it&apos;s a barely-used smartphone, a sofa that no longer fits your
              living room, or a stack of books you&apos;ve finished, there&apos;s someone
              nearby who&apos;d love it. Bechedaw exists to make that exchange simple,
              safe and even enjoyable.
            </p>
            <p className="text-muted-foreground">
              We&apos;re built for Bangladesh — prices in taka, neighbourhoods from Dhaka
              to Chattogram and Sylhet, and a support team that understands the local
              way of doing business.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {VALUES.map((value) => (
              <div
                key={value.title}
                className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-brand-saffron/25 text-brand-ink">
                  <value.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust steps */}
      <section className="section-space bg-card/45">
        <div className="page-shell">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">How we keep it trustworthy</span>
            <h2 className="display-title mt-3">Built-in guardrails at every step</h2>
            <p className="mt-3 text-muted-foreground">
              A marketplace is only as good as the trust between its members. Here&apos;s
              how Bechedaw protects both buyers and sellers.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_STEPS.map((step, index) => (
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
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page-shell section-space">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground shadow-[0_30px_70px_-40px_oklch(0.3_0.06_168/90%)] sm:px-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-brand-saffron/25 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-heading text-3xl font-semibold leading-tight">
                Join the Bechedaw community today.
              </h2>
              <p className="text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                Shop thoughtful finds, declutter your space, or do both. Creating an
                account takes less than a minute.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href="/register"
                className="h-12 rounded-full bg-brand-saffron px-6 font-semibold text-brand-ink hover:bg-brand-saffron/90"
              >
                Create account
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
