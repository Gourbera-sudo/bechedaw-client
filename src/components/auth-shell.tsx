import type { ReactNode } from "react";
import { BadgeCheck, Heart, ShieldCheck, Sparkles, Store } from "lucide-react";
import { LogoMark } from "@/components/logo";

const HIGHLIGHTS = [
  {
    icon: BadgeCheck,
    title: "Verified sellers & moderated listings",
    text: "Every seller and listing is reviewed by our team before going live.",
  },
  {
    icon: ShieldCheck,
    title: "Secure, server-verified payments",
    text: "Your order is confirmed only after payment is verified on our server.",
  },
  {
    icon: Sparkles,
    title: "AI shopping assistant",
    text: "Describe what you need and your budget — get real listings in seconds.",
  },
];

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="grid overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-[0_30px_80px_-48px_oklch(0.3_0.06_168/60%)] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-saffron/25 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-[oklch(0.6_0.1_200/25%)] blur-3xl"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2.5">
              <LogoMark className="h-10 w-10" />
              <span className="font-heading text-2xl font-semibold tracking-tight text-[oklch(0.97_0.014_85)]">
                bechedaw<span className="text-brand-saffron">.</span>
                <span className="text-sm font-medium text-white/70">com</span>
              </span>
            </span>
            <h2 className="mt-10 max-w-sm font-heading text-3xl font-semibold leading-tight sm:text-[2.1rem]">
              Give great things a second home.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
              Join a community marketplace built on verified sellers, moderated listings
              and honest reviews across Bangladesh.
            </p>
          </div>

          <ul className="relative mt-10 space-y-5">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-saffron">
                  <item.icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-primary-foreground/70">
                    {item.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="relative mt-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-saffron/20 text-brand-saffron">
              <Heart className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold">Over 100 pre-loved finds</p>
              <p className="text-[11px] text-primary-foreground/70">
                from books and gadgets to furniture and fashion.
              </p>
            </div>
          </div>
        </aside>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <span className="eyebrow">
              <Store className="size-3.5" /> {eyebrow}
            </span>
            <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
