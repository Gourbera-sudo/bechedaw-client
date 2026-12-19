import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Privacy",
  description:
    "Bechedaw.com terms of service, marketplace rules, and privacy overview for buyers and sellers.",
};

const SECTIONS = [
  {
    id: "acceptance",
    title: "1. Acceptance of terms",
    body: [
      "By creating an account or using Bechedaw.com (the \"Platform\"), you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use the Platform.",
      "You must be at least 18 years old, or have permission from a parent or guardian, to buy or sell on Bechedaw.com. You are responsible for keeping your login credentials secure.",
    ],
  },
  {
    id: "accounts",
    title: "2. Accounts and roles",
    body: [
      "Buyers can browse listings, place orders, save items to a wishlist, and leave reviews after a delivered order. Buyers may apply to become a seller from their dashboard.",
      "Seller accounts require admin approval. Until approved, seller tools are unavailable. Sellers must provide accurate business details and a valid identification document during application.",
      "Administrators may suspend or ban accounts that violate these terms, post fraudulent listings, or attempt to abuse the payment or review systems.",
    ],
  },
  {
    id: "listings",
    title: "3. Listings and moderation",
    body: [
      "Sellers are solely responsible for the accuracy of their listings, including descriptions, photographs, pricing, condition and location. Prohibited items include stolen goods, counterfeit products, weapons, illegal substances, and anything that violates Bangladeshi law.",
      "Every new or edited listing is reviewed by an administrator before it becomes publicly visible. Bechedaw may approve, reject, feature or remove any listing at its discretion.",
    ],
  },
  {
    id: "orders-payments",
    title: "4. Orders and payments",
    body: [
      "An order is created when a buyer confirms a listing and provides a shipping address. The order amount is taken from the listing price stored on our server, never from the client.",
      "Payments are processed through our payment gateway (Stripe when configured, or the in-app sandbox gateway for testing). A listing can only be sold once, and duplicate payments for the same order are prevented.",
      "Unpaid orders may be cancelled by the buyer. Paid orders can only be cancelled or refunded through an administrator. Refunds are returned to the original payment method.",
    ],
  },
  {
    id: "shipping-reviews",
    title: "5. Shipping, delivery and reviews",
    body: [
      "Sellers must ship paid orders promptly and mark them as shipped. The buyer or seller may mark a shipped order as delivered once it arrives.",
      "Only the buyer of a delivered order may submit a review, and only one review is allowed per order. Reviews must be honest and respectful. Administrators may remove reviews that violate these guidelines.",
    ],
  },
  {
    id: "privacy",
    title: "6. Privacy and data",
    body: [
      "We collect the information you provide when creating an account (such as your name, email address, phone number, address and profile photo), along with listing, order, payment and review records needed to operate the marketplace.",
      "Authentication is handled by BetterAuth and passwords are stored securely by the authentication provider. We never store full card details on Bechedaw servers; payment details are handled by the payment processor.",
      "Your data is used to provide and improve the Platform, send order and account notifications, prevent fraud, and comply with legal obligations. We do not sell your personal information.",
    ],
  },
  {
    id: "cookies",
    title: "7. Cookies and sessions",
    body: [
      "We use essential cookies to keep you signed in and to secure your session. By using the Platform you consent to the use of these essential cookies.",
    ],
  },
  {
    id: "liability",
    title: "8. Limitation of liability",
    body: [
      "Bechedaw.com provides a venue connecting buyers and sellers. While we moderate listings and verify payments, we are not a party to the transaction between buyer and seller and are not responsible for the condition, legality or quality of items listed.",
      "To the maximum extent permitted by law, Bechedaw.com is not liable for indirect, incidental or consequential damages arising from your use of the Platform.",
    ],
  },
  {
    id: "contact",
    title: "9. Contact and changes",
    body: [
      "We may update these terms from time to time. Material changes will be announced on the Platform. Continued use after changes take effect constitutes acceptance.",
      "Questions about these terms or your data can be sent to hello@bechedaw.com or through our contact page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(32rem 20rem at 90% 0%, oklch(0.8 0.145 74 / 16%), transparent 60%), radial-gradient(26rem 18rem at 0% 100%, oklch(0.36 0.07 168 / 10%), transparent 60%)",
          }}
        />
        <div className="page-shell py-12 sm:py-16">
          <span className="eyebrow">
            <FileText className="size-3.5" /> Legal
          </span>
          <h1 className="display-title mt-3">Terms of Service & Privacy Policy</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Clear rules keep a community marketplace healthy. This page explains how
            Bechedaw.com works, what we expect from buyers and sellers, and how we handle
            your data.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" /> Last updated: December 2026
          </p>
        </div>
      </section>

      <section className="page-shell section-space">
        <div className="grid gap-10 lg:grid-cols-[15rem_1fr]">
          <aside className="hidden lg:block">
            <nav
              aria-label="On this page"
              className="sticky top-24 rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
            >
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                On this page
              </p>
              <ul className="space-y-1.5">
                {SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {section.title.replace(/^\d+\.\s*/, "")}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <div className="min-w-0 space-y-8">
            {SECTIONS.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-28 rounded-2xl border border-border/80 bg-card p-6 shadow-sm sm:p-8"
              >
                <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.body.map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </article>
            ))}

            <p className="text-sm text-muted-foreground">
              Still have a question?{" "}
              <Link href="/contact" className="font-semibold text-primary hover:underline">
                Contact our team
              </Link>{" "}
              and we&apos;ll be happy to help.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
