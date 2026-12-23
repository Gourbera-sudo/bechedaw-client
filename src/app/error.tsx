"use client";

import { useEffect } from "react";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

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
        <span className="flex size-20 items-center justify-center rounded-3xl bg-destructive/10 text-destructive shadow-sm">
          <AlertTriangle className="size-9" />
        </span>
        <h1 className="mt-6 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          We hit an unexpected error while loading this page. Try again, or head back to
          the home page while we look into it.
        </p>
        {error.digest && (
          <p className="mt-3 rounded-full bg-secondary px-3 py-1 font-mono text-xs text-muted-foreground">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button onClick={reset} className="h-11 rounded-full px-5 font-semibold">
            <RefreshCw className="size-4" /> Try again
          </Button>
          <ButtonLink
            href="/"
            variant="outline"
            className="h-11 rounded-full border-primary/25 px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Home className="size-4" /> Back to home
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
