import { ArrowLeft, Compass, Home, SearchX } from "lucide-react";
import { ButtonLink } from "@/components/button-link";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(32rem 22rem at 85% 10%, oklch(0.8 0.145 74 / 16%), transparent 60%), radial-gradient(28rem 20rem at 5% 90%, oklch(0.36 0.07 168 / 11%), transparent 60%)",
        }}
      />
      <div className="page-shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-secondary text-primary shadow-sm">
          <SearchX className="size-9" />
        </span>
        <p className="mt-6 font-heading text-6xl font-semibold tracking-tight text-primary/20 sm:text-7xl">
          404
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          This page has found a new home
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you&apos;re looking for doesn&apos;t exist, may have been moved, or the
          listing could have been sold or removed.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" className="h-11 rounded-full px-5 font-semibold">
            <Home className="size-4" /> Back to home
          </ButtonLink>
          <ButtonLink
            href="/listings"
            variant="outline"
            className="h-11 rounded-full border-primary/25 px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Compass className="size-4" /> Browse listings
          </ButtonLink>
          <ButtonLink href="/categories" variant="outline" className="h-11 rounded-full px-5 font-semibold">
            <ArrowLeft className="size-4" /> Categories
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
