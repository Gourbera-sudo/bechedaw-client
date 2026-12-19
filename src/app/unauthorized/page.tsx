import type { Metadata } from "next";
import { ArrowLeft, Home, LockKeyhole, ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/button-link";

export const metadata: Metadata = {
  title: "Unauthorized",
  description: "You do not have permission to view this page.",
};

export default function UnauthorizedPage() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(32rem 22rem at 85% 10%, oklch(0.8 0.145 74 / 16%), transparent 60%), radial-gradient(28rem 20rem at 5% 90%, oklch(0.56 0.2 27 / 10%), transparent 60%)",
        }}
      />
      <div className="page-shell flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-destructive/10 text-destructive shadow-sm">
          <ShieldAlert className="size-9" />
        </span>
        <p className="mt-6 font-heading text-6xl font-semibold tracking-tight text-primary/20">
          403
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          You don&apos;t have access to this area
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          This page is restricted to a different account role or requires you to sign in.
          If you think this is a mistake, contact our support team.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/login" className="h-11 rounded-full px-5 font-semibold">
            <LockKeyhole className="size-4" /> Sign in with another account
          </ButtonLink>
          <ButtonLink
            href="/"
            variant="outline"
            className="h-11 rounded-full border-primary/25 px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Home className="size-4" /> Back to home
          </ButtonLink>
          <ButtonLink href="/listings" variant="outline" className="h-11 rounded-full px-5 font-semibold">
            <ArrowLeft className="size-4" /> Browse listings
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
