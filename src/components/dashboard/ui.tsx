import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/button-link";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border/80 bg-card p-5 shadow-sm",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary/8 text-primary">
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="mt-3 font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-border/80 bg-card p-5 shadow-sm sm:p-6",
        className,
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-semibold tracking-tight">{title}</h2>
          {description && (
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          )}
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function PendingSellerNotice({
  status,
}: {
  status?: string | null;
}) {
  const rejected = status === "rejected";
  return (
    <div className="rounded-3xl border border-brand-saffron/40 bg-brand-saffron/10 p-6 sm:p-8">
      <span className="eyebrow">Seller tools locked</span>
      <h2 className="mt-3 font-heading text-2xl font-semibold tracking-tight">
        {rejected
          ? "Your seller application was not approved"
          : "Your seller account is pending admin approval"}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {rejected
          ? "You can review your details and submit a fresh application from your account. Once approved, your seller tools and listing form will unlock."
          : "Our admin team reviews every seller application, usually within one to two business days. You'll get a notification as soon as a decision is made. Until then, listing and sales tools are unavailable."}
      </p>
    </div>
  );
}

export function SellerLockedNotice({
  status,
  suspended,
}: {
  status?: string | null;
  suspended?: boolean;
}) {
  if (suspended) {
    return (
      <div className="rounded-3xl border border-destructive/30 bg-destructive/6 p-6 sm:p-8">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
          <ShieldAlert className="size-5" />
        </span>
        <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight">
          Your seller account has been suspended
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Selling tools are paused while our team reviews your account. Existing orders
          and order history are preserved. Please reach out to Bechedaw support if you
          believe this was a mistake.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href="/contact" className="h-10 rounded-full px-5 font-semibold">
            Contact support
          </ButtonLink>
          <ButtonLink
            href="/dashboard/seller/purchases"
            variant="outline"
            className="h-10 rounded-full px-5"
          >
            My purchases
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PendingSellerNotice status={status} />
      <div className="flex flex-wrap gap-2">
        <ButtonLink
          href="/dashboard/seller/profile"
          variant="outline"
          className="h-10 rounded-full px-5"
        >
          View profile
        </ButtonLink>
        <ButtonLink
          href="/dashboard/seller/purchases"
          variant="ghost"
          className="h-10 rounded-full px-5"
        >
          My purchases
        </ButtonLink>
      </div>
    </div>
  );
}

export function DistributionBars({
  items,
  emptyLabel = "No activity yet",
}: {
  items: { label: string; count: number }[];
  emptyLabel?: string;
}) {
  const visible = items.filter((item) => item.count > 0);
  if (visible.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>;
  }
  const max = Math.max(1, ...visible.map((item) => item.count));
  return (
    <ul className="space-y-3">
      {visible.map((item) => (
        <li key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="font-medium capitalize">{item.label}</span>
            <span className="tabular-nums text-muted-foreground">{item.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${Math.round((item.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MiniBarChart({
  items,
  formatValue,
}: {
  items: { label: string; value: number }[];
  formatValue?: (value: number) => string;
}) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={`${item.label}-${index}`}
          className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3"
        >
          <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
          <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-brand-saffron transition-[width]"
              style={{
                width:
                  item.value > 0
                    ? `${Math.max(4, Math.round((item.value / max) * 100))}%`
                    : "0%",
              }}
            />
          </div>
          <span className="min-w-16 text-right text-xs font-semibold tabular-nums">
            {formatValue ? formatValue(item.value) : item.value}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function DashboardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      <div className="h-9 w-56 animate-pulse rounded-full bg-secondary" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-border/80 bg-card"
          />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-24 animate-pulse rounded-2xl border border-border/80 bg-card"
        />
      ))}
    </div>
  );
}
