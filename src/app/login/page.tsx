"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, KeyRound, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth-shell";
import { dashboardPathFor, useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, clearTokenCache } from "@/lib/api";
import { signIn } from "@/lib/auth-client";
import type { AppUser } from "@/lib/types";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@bechedaw.com", password: "Admin@123" },
  { label: "Buyer", email: "buyer@bechedaw.com", password: "Buyer@123" },
  { label: "Seller", email: "seller@bechedaw.com", password: "Seller@123" },
  { label: "Pending seller", email: "pending@bechedaw.com", password: "Pending@123" },
];

function safeNext(next: string | null): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  if (next.startsWith("/login") || next.startsWith("/register")) return null;
  return next;
}

function LoginSkeleton() {
  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="grid min-h-[34rem] animate-pulse overflow-hidden rounded-[2rem] border border-border/80 bg-card lg:grid-cols-2">
        <div className="hidden bg-primary/80 lg:block" />
        <div className="space-y-4 p-10">
          <div className="h-6 w-28 rounded-full bg-secondary" />
          <div className="h-10 w-3/4 rounded-lg bg-secondary" />
          <div className="h-4 w-full rounded bg-secondary" />
          <div className="h-12 w-full rounded-xl bg-secondary" />
          <div className="h-12 w-full rounded-xl bg-secondary" />
        </div>
      </div>
    </div>
  );
}

function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const { refresh } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setFormError("Please enter your password.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });
      if (result.error) {
        setFormError(result.error.message ?? "Invalid email or password.");
        return;
      }
      clearTokenCache();
      let destination = next;
      let firstName = "there";
      try {
        const profile = await apiFetch<{ success: boolean; data: AppUser }>("/api/users/me", {
          auth: true,
        });
        firstName = profile.data.name.split(" ")[0] || "there";
        if (profile.data.isBanned) {
          setFormError("This account has been banned. Please contact support.");
          return;
        }
        if (!destination) destination = dashboardPathFor(profile.data);
      } catch {
        if (!destination) destination = "/";
      }
      await refresh();
      toast.success(`Welcome back, ${firstName}!`);
      router.push(destination ?? "/");
    } catch {
      setFormError("We couldn't reach the server. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Log in to your account"
      description="Pick up right where you left off — track orders, manage listings or discover something new."
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
          >
            {formError}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="login-email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-12 rounded-xl bg-background pl-10 text-[15px]"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <Link
              href="/contact"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="h-12 rounded-xl bg-background pl-10 pr-11 text-[15px]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 w-full rounded-full text-base font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Signing in…
            </>
          ) : (
            <>
              <KeyRound className="size-4" /> Sign in
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-border/80 bg-background/70 p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-primary" />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Demo accounts — click to fill
          </p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword(account.password);
                setFormError(null);
              }}
              className="rounded-xl border border-border/80 bg-card px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-secondary/60"
            >
              <span className="block text-xs font-semibold text-foreground">
                {account.label}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {account.email}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to Bechedaw?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginView />
    </Suspense>
  );
}
