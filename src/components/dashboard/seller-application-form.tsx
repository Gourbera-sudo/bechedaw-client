"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  FileImage,
  ImagePlus,
  Loader2,
  RefreshCw,
  Send,
  Store,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { ErrorState } from "@/components/states";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate } from "@/lib/api";
import type { SellerApplication } from "@/lib/types";
import { Panel } from "./ui";

interface ApplicationDraft {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}

function ApplicationForm({
  initial,
  resubmit,
  onDone,
}: {
  initial?: Partial<ApplicationDraft> | null;
  resubmit?: boolean;
  onDone: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [businessName, setBusinessName] = useState(initial?.businessName ?? "");
  const [businessDescription, setBusinessDescription] = useState(
    initial?.businessDescription ?? "",
  );
  const [documentValue, setDocumentValue] = useState(
    initial?.nidOrDocument ?? "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const docIsDataImage = documentValue.startsWith("data:image/");
  const docPreview = docIsDataImage
    ? documentValue
    : /^https?:\/\//i.test(documentValue)
      ? documentValue
      : null;

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Document image is too large", {
        description: "Please upload an image under 1.5 MB.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDocumentValue(reader.result);
        toast.success("Document image attached");
      }
    };
    reader.readAsDataURL(file);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (businessName.trim().length < 2) {
      setError("Please enter your business or shop name.");
      return;
    }
    if (businessDescription.trim().length < 10) {
      setError("Tell us a little more about what you sell (at least 10 characters).");
      return;
    }
    if (documentValue.trim().length < 3) {
      setError("Please add your Aadhaar / PAN / business document link or upload an image.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        "/api/seller-applications",
        {
          method: "POST",
          auth: true,
          body: {
            businessName: businessName.trim(),
            businessDescription: businessDescription.trim(),
            nidOrDocument: documentValue.trim(),
          },
        },
      );
      toast.success(res.message ?? "Seller application submitted");
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {resubmit && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-muted-foreground">
          Update the details below and resubmit. Your previous application details are
          pre-filled to save you time.
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/8 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="seller-business-name">Shop or business name</Label>
        <Input
          id="seller-business-name"
          value={businessName}
          onChange={(event) => setBusinessName(event.target.value)}
          placeholder="e.g. Bengaluru Cycle Corner"
          maxLength={120}
          className="h-11 rounded-xl bg-background"
        />
        <p className="text-xs text-muted-foreground">
          This is the name buyers will see on your listings and reviews.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="seller-business-description">What do you sell?</Label>
        <Textarea
          id="seller-business-description"
          value={businessDescription}
          onChange={(event) => setBusinessDescription(event.target.value)}
          placeholder="Tell buyers about the pre-loved goods you sell, how you check them, and where you ship from."
          rows={4}
          maxLength={2000}
          className="rounded-xl bg-background"
        />
        <p className="text-xs text-muted-foreground">
          {businessDescription.trim().length}/10 characters minimum
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="seller-document">
            Aadhaar / PAN / business document
          </Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="seller-document"
              value={docIsDataImage ? "" : documentValue}
              onChange={(event) => setDocumentValue(event.target.value)}
              placeholder={
                docIsDataImage
                  ? "Document image attached — remove it to paste a link instead"
                  : "https://… link to your document"
              }
              disabled={docIsDataImage}
              className="h-11 flex-1 rounded-xl bg-background"
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                onFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <Button
              type="button"
              variant="outline"
              className="h-11 shrink-0 rounded-xl px-4"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="size-4" /> Upload image
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Used only to verify your identity. Upload a JPG/PNG under 1.5 MB or paste a
            secure link — never share OTPs or passwords.
          </p>
        </div>

        {docPreview && (
          <div className="relative h-40 w-full max-w-xs overflow-hidden rounded-2xl border border-border/80 bg-secondary">
            <SafeImage src={docPreview} alt="Uploaded verification document" />
            <button
              type="button"
              onClick={() => setDocumentValue("")}
              aria-label="Remove document image"
              className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-colors hover:bg-destructive hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          By applying you confirm the details are accurate. Admin approval usually takes
          1–2 business days.
        </p>
        <Button
          type="submit"
          disabled={submitting}
          className="h-11 shrink-0 rounded-full px-6 font-semibold"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Submitting…
            </>
          ) : (
            <>
              <Send className="size-4" /> {resubmit ? "Resubmit application" : "Submit application"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

export function SellerApplicationForm() {
  const { user, refresh } = useAuth();
  const canApply =
    user?.role !== "admin" &&
    !(user?.role === "seller" && user?.sellerStatus === "approved");
  const { data: application, loading, error, reload } = useApi<SellerApplication | null>(
    canApply ? "/api/seller-applications/me" : null,
    null,
    true,
  );
  const [checking, setChecking] = useState(false);

  if (!user) return null;

  if (user.role === "admin") {
    return (
      <Panel title="Admins already have marketplace access">
        <p className="text-sm text-muted-foreground">
          Admin accounts can moderate sellers and listings from the admin dashboard.
        </p>
        <ButtonLink href="/dashboard/admin" className="mt-4 h-10 rounded-full px-5">
          Go to admin dashboard
        </ButtonLink>
      </Panel>
    );
  }

  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <Panel title="You're already an approved seller">
        <p className="text-sm text-muted-foreground">
          Head to your seller dashboard to create listings and manage orders.
        </p>
        <ButtonLink href="/dashboard/seller" className="mt-4 h-10 rounded-full px-5">
          <Store className="size-4" /> Open seller dashboard
        </ButtonLink>
      </Panel>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-3xl border border-border/80 bg-card" />
        <div className="h-72 animate-pulse rounded-3xl border border-border/80 bg-card" />
      </div>
    );
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;

  const refreshStatus = async () => {
    setChecking(true);
    try {
      await refresh();
      reload();
      toast.success("Status refreshed");
    } finally {
      setChecking(false);
    }
  };

  if (application?.status === "pending") {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-brand-saffron/40 bg-brand-saffron/10 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-saffron/25 text-brand-ink">
              <Clock className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Application status
              </p>
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                Pending admin review
              </h2>
            </div>
            <StatusBadge value="pending" className="ml-auto" />
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Thanks, {user.name.split(" ")[0]}! Our admin team is reviewing your
            application for <strong>{application.businessName}</strong>. You&apos;ll get a
            notification once a decision is made. Until approved, seller tools stay
            locked.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="h-10 rounded-full px-5"
              disabled={checking}
              onClick={() => void refreshStatus()}
            >
              <RefreshCw className={checking ? "size-4 animate-spin" : "size-4"} />
              {checking ? "Checking…" : "Check status"}
            </Button>
            <ButtonLink href="/listings" variant="ghost" className="h-10 rounded-full px-5">
              Browse listings
            </ButtonLink>
          </div>
        </div>

        <Panel title="Submitted application">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Shop or business name
              </dt>
              <dd className="mt-1 font-medium">{application.businessName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                What you sell
              </dt>
              <dd className="mt-1 leading-relaxed text-muted-foreground">
                {application.businessDescription}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Verification document
              </dt>
              <dd className="mt-2">
                <div className="h-36 w-full max-w-xs overflow-hidden rounded-2xl border border-border/80 bg-secondary">
                  <SafeImage
                    src={application.nidOrDocument}
                    alt="Submitted verification document"
                  />
                </div>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Submitted on
              </dt>
              <dd className="mt-1">{formatDate(application.createdAt)}</dd>
            </div>
          </dl>
          <div className="mt-5 flex items-start gap-2 rounded-2xl bg-secondary/70 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            <FileImage className="mt-0.5 size-4 shrink-0" />
            Need to correct something? You can update your details and reapply if the
            application is rejected.
          </div>
        </Panel>
      </div>
    );
  }

  const rejected = application?.status === "rejected";

  return (
    <div className="space-y-5">
      {rejected && (
        <div className="rounded-3xl border border-destructive/25 bg-destructive/5 p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <BadgeCheck className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Previous application
              </p>
              <h2 className="font-heading text-xl font-semibold tracking-tight">
                Not approved — you can apply again
              </h2>
            </div>
            <StatusBadge value="rejected" className="ml-auto" />
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Your earlier application for <strong>{application?.businessName}</strong>{" "}
            was not approved. Review the details below, make any corrections, and submit
            it for another review.
          </p>
        </div>
      )}

      <Panel
        title={rejected ? "Update and resubmit your application" : "Tell us about your shop"}
        description="Verified sellers can list pre-loved goods, manage orders and receive secure payouts."
      >
        <ApplicationForm
          key={application?.id ?? "new"}
          initial={
            rejected && application
              ? {
                  businessName: application.businessName,
                  businessDescription: application.businessDescription,
                  nidOrDocument: application.nidOrDocument,
                }
              : null
          }
          resubmit={rejected}
          onDone={async () => {
            await refresh();
            reload();
          }}
        />
      </Panel>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: Store,
            title: "Admin-verified sellers",
            text: "Every application is reviewed by our team before your shop goes live.",
          },
          {
            icon: CheckCircle2,
            title: "Moderated listings",
            text: "Each listing is approved before buyers can see it.",
          },
          {
            icon: ImagePlus,
            title: "Secure payments",
            text: "Buyers pay through the platform and orders update automatically.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/8 text-primary">
              <item.icon className="size-4.5" />
            </span>
            <p className="mt-3 text-sm font-semibold">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
