import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircleQuestion, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { ButtonLink } from "@/components/button-link";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Bechedaw.com support team for help buying, selling or using the marketplace.",
};

const CONTACT_CARDS = [
  {
    icon: MapPin,
    title: "Visit our office",
    lines: ["College Street, Kolkata 700073", "West Bengal, India"],
  },
  {
    icon: Mail,
    title: "Email us",
    lines: ["hello@bechedaw.com", "support@bechedaw.com"],
  },
  {
    icon: Phone,
    title: "Call us",
    lines: ["+91 83728 95211", "Mon–Sat, 10am–6pm"],
  },
  {
    icon: Clock,
    title: "Response time",
    lines: ["Usually within one business day", "Urgent order issues prioritised"],
  },
];

const FAQS = [
  {
    question: "How long does seller approval take?",
    answer:
      "Our admin team reviews seller applications as quickly as possible, usually within one to two business days. You'll receive a notification as soon as a decision is made.",
  },
  {
    question: "Why can't I see my new listing?",
    answer:
      "Every new or edited listing is reviewed by an admin before it goes live. You can track its status (pending, approved or rejected) from your seller dashboard.",
  },
  {
    question: "How do payments work?",
    answer:
      "Once you confirm an order, you'll be taken to our payment gateway. In sandbox mode you can simulate a successful or failed payment; with Stripe configured, you'll pay on Stripe's secure checkout page.",
  },
  {
    question: "Can I edit or delete my review?",
    answer:
      "Reviews can be left once per delivered order. If a review violates our guidelines, an admin can remove it. Contact support if you believe a review is abusive.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "radial-gradient(34rem 20rem at 88% 0%, oklch(0.8 0.145 74 / 18%), transparent 60%), radial-gradient(28rem 20rem at 0% 100%, oklch(0.36 0.07 168 / 10%), transparent 60%)",
          }}
        />
        <div className="page-shell py-12 sm:py-16">
          <span className="eyebrow">
            <MessageCircleQuestion className="size-3.5" /> We&apos;re here to help
          </span>
          <h1 className="display-title mt-3 max-w-3xl">Contact Bechedaw.com</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Questions about an order, a listing, or selling on Bechedaw? Send us a message
            or reach out through any of the channels below.
          </p>
        </div>
      </section>

      <section className="page-shell section-space">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <ContactForm />

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {CONTACT_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/8 text-primary">
                    <card.icon className="size-5" />
                  </span>
                  <h2 className="mt-4 font-heading text-base font-semibold">{card.title}</h2>
                  {card.lines.map((line) => (
                    <p key={line} className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm">
              <h2 className="font-heading text-lg font-semibold">
                Looking for quick answers?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
                Our AI shopping assistant can answer common questions about buying,
                selling, payments and reviews — any time of day.
              </p>
              <ButtonLink
                href="/assistant"
                className="mt-4 h-10 rounded-full bg-brand-saffron px-5 font-semibold text-brand-ink hover:bg-brand-saffron/90"
              >
                Ask the assistant
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border/70 bg-card/45">
        <div className="page-shell section-space">
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Frequently asked</span>
            <h2 className="display-title mt-3">Quick answers to common questions</h2>
          </div>
          <div className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-2">
            {FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm"
              >
                <h3 className="font-heading text-base font-semibold">{faq.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
