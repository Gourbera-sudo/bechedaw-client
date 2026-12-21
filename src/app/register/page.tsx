"use client";

import { Suspense, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Upload,
  User,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth-shell";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, clearTokenCache, errorMessage } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type AccountType = "buy" | "sell";

function passwordChecks(password: string) {
  return {
    length: password.length >= 6,
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
  };
}

function RegisterSkeleton() {
  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="grid min-h-[40rem] animate-pulse overflow-hidden rounded-[2rem] border border-border/80 bg-card lg:grid-cols-2">
        <div className="hidden bg-primary/80 lg:block" />
        <div className="space-y-4 p-10">
          <div className="h-6 w-28 rounded-full bg-secondary" />
          <div className="h-10 w-3/4 rounded-lg bg-secondary" />
          <div className="h-12 w-full rounded-xl bg-secondary" />
          <div className="h-12 w-full rounded-xl bg-secondary" />
          <div className="h-12 w-full rounded-xl bg-secondary" />
        </div>
      </div>
    </div>
  );
}

function RegisterView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialRole: AccountType = searchParams.get("role") === "sell" ? "sell" : "buy";
  const [accountType, setAccountType] = useState<AccountType>(initialRole);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [profileImage, setProfileImage] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");

  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const checks = passwordChecks(password);
  const passwordValid = checks.length && checks.lower && checks.upper;

  const onImageFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Image is too large", { description: "Please choose an image under 1.5 MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setProfileImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (name.trim().length < 2) return setFormError("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setFormError("Please enter a valid email address.");
    }
    if (!passwordValid) {
      return setFormError(
        "Password must be at least 6 characters and include uppercase and lowercase letters.",
      );
    }
    if (password !== confirmPassword) {
      return setFormError("Passwords do not match.");
    }
    if (accountType === "sell") {
      if (businessName.trim().length < 2) {
        return setFormError("Please enter your shop or business name.");
      }
      if (businessDescription.trim().length < 10) {
        return setFormError("Tell us a little more about what you plan to sell (at least 10 characters).");
      }
      if (nidOrDocument.trim().length < 3) {
        return setFormError("Please provide your Aadhaar/PAN or trade licence number.");
      }
    }
    if (!agreed) {
      return setFormError("Please agree to the Terms of Service and Privacy Policy.");
    }

    setSubmitting(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: accountType === "sell" ? "seller" : "user",
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(address.trim() ? { address: address.trim() } : {}),
        ...(profileImage ? { profileImage } : {}),
        ...(accountType === "sell"
          ? {
              businessName: businessName.trim(),
              businessDescription: businessDescription.trim(),
            }
          : {}),
      });
      if (result.error) {
        setFormError(result.error.message ?? "We couldn't create your account. Please try again.");
        return;
      }
      clearTokenCache();

      if (accountType === "sell") {
        try {
          await apiFetch("/api/seller-applications", {
            method: "POST",
            auth: true,
            body: {
              businessName: businessName.trim(),
              businessDescription: businessDescription.trim(),
              nidOrDocument: nidOrDocument.trim(),
            },
          });
        } catch (error) {
          toast.warning("Account created, but we couldn't submit your seller application", {
            description: `${errorMessage(error)} You can submit it again from your dashboard.`,
          });
        }
      }

      await refresh();
      toast.success(
        accountType === "sell"
          ? "Seller account created — awaiting admin approval"
          : "Welcome to Bechedaw!",
        {
          description:
            accountType === "sell"
              ? "Our admin team will review your application shortly."
              : "Your buyer account is ready. Start exploring pre-loved finds.",
        },
      );
      router.push(accountType === "sell" ? "/dashboard/seller" : "/dashboard/user");
    } catch {
      setFormError("We couldn't reach the server. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Join the community"
      title="Create your Bechedaw account"
      description="Choose how you'd like to start — buy great pre-loved things, or open a seller account to reach buyers across India."
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
          >
            {formError}
          </div>
        )}

        {/* Account type */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setAccountType("buy")}
            aria-pressed={accountType === "buy"}
            className={cn(
              "flex flex-col items-start gap-1.5 rounded-2xl border-2 p-4 text-left transition-all",
              accountType === "buy"
                ? "border-primary bg-primary/6 shadow-sm"
                : "border-border bg-background hover:border-primary/35",
            )}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-xl",
                accountType === "buy"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-primary",
              )}
            >
              <ShoppingBag className="size-4" />
            </span>
            <span className="font-heading text-base font-semibold">Buy</span>
            <span className="text-[11px] leading-snug text-muted-foreground">
              Browse, buy and save favourites instantly.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType("sell")}
            aria-pressed={accountType === "sell"}
            className={cn(
              "flex flex-col items-start gap-1.5 rounded-2xl border-2 p-4 text-left transition-all",
              accountType === "sell"
                ? "border-primary bg-primary/6 shadow-sm"
                : "border-border bg-background hover:border-primary/35",
            )}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-xl",
                accountType === "sell"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-primary",
              )}
            >
              <BriefcaseBusiness className="size-4" />
            </span>
            <span className="font-heading text-base font-semibold">Sell</span>
            <span className="text-[11px] leading-snug text-muted-foreground">
              Apply for a seller account (admin approval required).
            </span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="register-name">Full name</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                placeholder="Your Full Name"
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-email">Email address</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-phone">Phone</Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                placeholder="+91 XXXXXXXXXX"
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                className="h-11 rounded-xl bg-background pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-confirm">Confirm password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-confirm"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Repeat your password"
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="register-address">Address (optional)</Label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="register-address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                autoComplete="street-address"
                placeholder="House, road, area, city"
                className="h-11 rounded-xl bg-background pl-10"
              />
            </div>
          </div>
        </div>

        {password.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-xl bg-background px-3 py-2.5 text-xs">
            {[
              { ok: checks.length, label: "At least 6 characters" },
              { ok: checks.upper, label: "One uppercase letter" },
              { ok: checks.lower, label: "One lowercase letter" },
            ].map((rule) => (
              <span
                key={rule.label}
                className={cn(
                  "inline-flex items-center gap-1.5",
                  rule.ok ? "font-medium text-primary" : "text-muted-foreground",
                )}
              >
                <Check className={cn("size-3.5", !rule.ok && "opacity-35")} /> {rule.label}
              </span>
            ))}
          </div>
        )}

        {/* Profile photo */}
        <div className="space-y-2">
          <Label>Profile photo (optional)</Label>
          <div className="flex flex-wrap items-center gap-3">
            {profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profileImage}
                alt="Profile preview"
                className="size-12 rounded-full border border-border object-cover"
              />
            ) : (
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <ImagePlus className="size-5" />
              </span>
            )}
            <Input
              value={profileImage.startsWith("data:") ? "" : profileImage}
              onChange={(event) => setProfileImage(event.target.value)}
              placeholder="Paste an image URL…"
              className="h-10 flex-1 rounded-xl bg-background"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => onImageFile(event.target.files?.[0])}
            />
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl px-3"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="size-4" /> Upload
            </Button>
            {profileImage && (
              <Button
                type="button"
                variant="ghost"
                className="h-10 rounded-xl px-3 text-muted-foreground"
                onClick={() => setProfileImage("")}
              >
                Remove
              </Button>
            )}
          </div>
        </div>

        {/* Seller fields */}
        {accountType === "sell" && (
          <div className="space-y-4 rounded-2xl border border-primary/20 bg-primary/4 p-4">
            <div className="flex items-start gap-2.5">
              <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Seller accounts are reviewed by an admin before you can publish listings.
                Your shop details are sent with your application.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-business">Shop or business name</Label>
              <Input
                id="register-business"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="e.g. Kolkata Gadget Hub"
                className="h-11 rounded-xl bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-business-desc">What will you sell?</Label>
              <Textarea
                id="register-business-desc"
                value={businessDescription}
                onChange={(event) => setBusinessDescription(event.target.value)}
                placeholder="Tell us about the pre-loved items you plan to list…"
                rows={3}
                className="rounded-xl bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-nid">Aadhaar/PAN or trade licence number</Label>
              <Input
                id="register-nid"
                value={nidOrDocument}
                onChange={(event) => setNidOrDocument(event.target.value)}
                placeholder="e.g. PAN ABCDE1234F"
                className="h-11 rounded-xl bg-background"
              />
            </div>
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded border-input accent-[var(--primary)]"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="font-semibold text-primary hover:underline">
              Terms of Service &amp; Privacy Policy
            </Link>
            .
          </span>
        </label>

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 w-full rounded-full text-base font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Creating account…
            </>
          ) : (
            <>
              <UserPlus className="size-4" />
              {accountType === "sell" ? "Apply as a seller" : "Create buyer account"}
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<RegisterSkeleton />}>
      <RegisterView />
    </Suspense>
  );
}
