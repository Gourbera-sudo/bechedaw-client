"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GrInstagram } from "react-icons/gr";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/assistant", label: "AI Shopping Assistant" },
  { href: "/become-seller", label: "Become a Seller" },
];

const IMPORTANT_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms & Privacy" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Create Account" },
];

function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

export function Footer({ year }: { year: number }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const subscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubscribed(true);
    toast.success("You're on the list!", {
      description: "Fresh pre-loved finds and community drops will land in your inbox.",
    });
    setEmail("");
  };

  return (
    <footer className="mt-auto border-t border-border/70 bg-[oklch(0.27_0.05_168)] text-[oklch(0.93_0.015_85)]">
      <div className="page-shell grid gap-10 py-14 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.3fr] lg:gap-8">
        <div className="space-y-4">
          <div className="[&_span]:text-[oklch(0.96_0.015_85)] [&_span.text-muted-foreground]:text-[oklch(0.8_0.02_85)]">
            <Logo />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[oklch(0.82_0.02_85)]">
            Bechedaw.com is a trusted community marketplace for pre-owned goods — verified
            sellers, moderated listings, secure payments, and honest reviews in one calm,
            searchable place.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Bechedaw on X"
              className="flex size-10 items-center justify-center rounded-full bg-white/8 text-[oklch(0.95_0.015_85)] transition-colors hover:bg-brand-saffron hover:text-brand-ink"
            >
              <XLogo className="size-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Bechedaw on Facebook"
              className="flex size-10 items-center justify-center rounded-full bg-white/8 text-sm font-semibold text-[oklch(0.95_0.015_85)] transition-colors hover:bg-brand-saffron hover:text-brand-ink"
            >
              f
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Bechedaw on Instagram"
              className="flex size-10 items-center justify-center rounded-full bg-white/8 text-[11px] font-semibold tracking-wide text-[oklch(0.95_0.015_85)] transition-colors hover:bg-brand-saffron hover:text-brand-ink"
            >
              <GrInstagram />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-[oklch(0.97_0.014_85)]">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[oklch(0.82_0.02_85)] transition-colors hover:text-brand-saffron"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-base font-semibold text-[oklch(0.97_0.014_85)]">
            Important
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {IMPORTANT_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[oklch(0.82_0.02_85)] transition-colors hover:text-brand-saffron"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          <div>
            <h3 className="font-heading text-base font-semibold text-[oklch(0.97_0.014_85)]">
              Stay in the loop
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[oklch(0.82_0.02_85)]">
              Subscribe to our newsletter for new categories, featured finds and selling tips.
            </p>
            <form onSubmit={subscribe} className="mt-3 flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for newsletter"
                className="h-10 border-white/15 bg-white/8 text-[oklch(0.96_0.015_85)] placeholder:text-[oklch(0.72_0.02_85)] focus-visible:border-brand-saffron"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Subscribe to newsletter"
                className="size-10 shrink-0 rounded-lg bg-brand-saffron text-brand-ink hover:bg-brand-saffron/85"
              >
                <Send className="size-4" />
              </Button>
            </form>
            {subscribed && (
              <p className="mt-2 text-xs text-brand-saffron">
                Thanks for subscribing — see you in your inbox.
              </p>
            )}
          </div>
          <ul className="space-y-2 text-sm text-[oklch(0.82_0.02_85)]">
            <li className="flex items-center gap-2.5">
              <MapPin className="size-4 shrink-0 text-brand-saffron" />
              College Street, Kolkata, West Bengal, India
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-brand-saffron" />
              hello@bechedaw.com
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-brand-saffron" />
              +91 8372895211
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-shell flex flex-col items-center justify-between gap-2 py-5 text-xs text-[oklch(0.74_0.02_85)] sm:flex-row">
          <p>© {year} Bechedaw.com — All rights reserved.</p>
          <p>Built for thoughtful, circular living across India.</p>
        </div>
      </div>
    </footer>
  );
}
