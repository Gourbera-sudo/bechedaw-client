"use client";

import { useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  ExternalLink,
  Mail,
  Phone,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState, ErrorState, PageHeader } from "@/components/states";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { apiFetch, errorMessage, formatDate, formatDateTime } from "@/lib/api";
import type { AppUser, SellerApplication } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AdminSellerApplication extends Omit<SellerApplication, "user"> {
  user?: (AppUser & { _id?: string }) | null;
}

const FILTERS = ["pending", "approved", "rejected", "all"] as const;
type Filter = (typeof FILTERS)[number];

export default function AdminSellerApplicationsPage() {
  const { data: applications, loading, error, reload } = useApi<
    AdminSellerApplication[]
  >("/api/admin/seller-applications", [], true);
  const [filter, setFilter] = useState<Filter>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts: Record<Filter, number> = {
    pending: applications.filter((a) => a.status === "pending").length,
    approved: applications.filter((a) => a.status === "approved").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
    all: applications.length,
  };
  const visible =
    filter === "all"
      ? applications
      : applications.filter((a) => a.status === filter);

  const review = async (
    application: AdminSellerApplication,
    action: "approve" | "reject",
  ) => {
    const applicant =
      application.user?.name ?? application.user?.email ?? "this applicant";
    const label = action === "approve" ? "Approve" : "Reject";
    if (
      !window.confirm(
        `${label} seller application from ${applicant}?` +
          (action === "approve"
            ? " They will become an approved seller and can start listing items."
            : " Their account will stay a buyer account and they can reapply."),
      )
    ) {
      return;
    }
    setBusyId(application.id);
    try {
      const res = await apiFetch<{ success: boolean; message?: string }>(
        `/api/admin/seller-applications/${application.id}`,
        { method: "PATCH", auth: true, body: { action } },
      );
      toast.success(
        res.message ?? (action === "approve" ? "Application approved" : "Application rejected"),
      );
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Seller applications"
        description="Review shop details and verification documents before approving new sellers. Approved sellers receive seller tools immediately."
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-border/80 bg-card"
            />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                  filter === status
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/80 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {status}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    filter === status
                      ? "bg-primary-foreground/20"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {counts[status]}
                </span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              icon={BadgeCheck}
              title={
                filter === "pending"
                  ? "No pending seller applications"
                  : `No ${filter === "all" ? "" : `${filter} `}applications`
              }
              description={
                filter === "pending"
                  ? "You're all caught up. New applications will appear here for review."
                  : "Try another filter to see applications in other states."
              }
            />
          ) : (
            <div className="space-y-4">
              {visible.map((application) => {
                const busy = busyId === application.id;
                const user = application.user;
                const applicantName = user?.name ?? "Unknown applicant";
                const userId = user?.id ?? user?._id ?? application.userId;
                const isPending = application.status === "pending";
                return (
                  <article
                    key={application.id}
                    className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <UserAvatar
                          name={applicantName}
                          src={user?.profileImage ?? user?.image ?? null}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-heading text-lg font-semibold leading-tight">
                              {applicantName}
                            </h2>
                            <StatusBadge value={application.status} />
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            {user?.email && (
                              <span className="inline-flex items-center gap-1">
                                <Mail className="size-3.5" /> {user.email}
                              </span>
                            )}
                            {user?.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="size-3.5" /> {user.phone}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3.5" /> Applied{" "}
                              {formatDate(application.createdAt)}
                            </span>
                          </p>
                          <p className="mt-1 text-[11px] text-muted-foreground/80">
                            User ID: <span className="font-mono">{userId}</span>
                            {user?.sellerStatus
                              ? ` · sellerStatus: ${user.sellerStatus}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      {isPending && (
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <Button
                            size="sm"
                            disabled={busy}
                            className="h-9 rounded-full px-4"
                            onClick={() => void review(application, "approve")}
                          >
                            <Check className="size-3.5" />
                            {busy ? "Saving…" : "Approve seller"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            className="h-9 rounded-full px-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => void review(application, "reject")}
                          >
                            <X className="size-3.5" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 grid gap-4 border-t border-border/70 pt-4 lg:grid-cols-[minmax(0,1fr)_14rem]">
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Shop or business name
                          </p>
                          <p className="mt-0.5 text-sm font-semibold">
                            {application.businessName}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            What they sell
                          </p>
                          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                            {application.businessDescription}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            Role: <span className="font-medium text-foreground">{user?.role ?? "—"}</span>
                          </span>
                          <span>
                            Suspended:{" "}
                            <span className="font-medium text-foreground">
                              {user?.isSuspended ? "Yes" : "No"}
                            </span>
                          </span>
                          {application.reviewedAt && (
                            <span>
                              Reviewed: {formatDateTime(application.reviewedAt)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                          Verification document
                        </p>
                        <a
                          href={application.nidOrDocument}
                          target="_blank"
                          rel="noreferrer"
                          className="group relative block h-28 overflow-hidden rounded-xl border border-border/80 bg-secondary"
                          title="Open document in a new tab"
                        >
                          <SafeImage
                            src={application.nidOrDocument}
                            alt={`Verification document from ${applicantName}`}
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-1 text-[10px] font-semibold text-foreground shadow-sm group-hover:bg-primary group-hover:text-primary-foreground">
                            <ExternalLink className="size-3" /> Open
                          </span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
