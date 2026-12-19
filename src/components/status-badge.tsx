import { cn } from "@/lib/utils";

type Tone = "green" | "amber" | "red" | "blue" | "slate" | "violet";

const TONE_CLASSES: Record<Tone, string> = {
  green: "bg-emerald-600/12 text-emerald-800 ring-emerald-600/20",
  amber: "bg-amber-500/16 text-amber-900 ring-amber-600/25",
  red: "bg-rose-600/12 text-rose-800 ring-rose-600/20",
  blue: "bg-sky-600/12 text-sky-800 ring-sky-600/20",
  slate: "bg-slate-600/10 text-slate-700 ring-slate-600/20",
  violet: "bg-violet-600/12 text-violet-800 ring-violet-600/20",
};

const DOT_CLASSES: Record<Tone, string> = {
  green: "bg-emerald-600",
  amber: "bg-amber-500",
  red: "bg-rose-600",
  blue: "bg-sky-600",
  slate: "bg-slate-500",
  violet: "bg-violet-600",
};

const STATUS_TONES: Record<string, Tone> = {
  // order status
  pending: "amber",
  confirmed: "blue",
  shipped: "violet",
  delivered: "green",
  cancelled: "slate",
  refunded: "red",
  // payment / transaction status
  paid: "green",
  unpaid: "amber",
  failed: "red",
  // listing status
  approved: "green",
  active: "green",
  rejected: "red",
  sold: "blue",
  // seller status
  suspended: "red",
  banned: "red",
  // conditions
  new: "green",
  "like-new": "blue",
  used: "amber",
  refurbished: "violet",
};

const LABELS: Record<string, string> = {
  "like-new": "Like New",
  unpaid: "Unpaid",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

export function statusLabel(value: string): string {
  return LABELS[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}

export function StatusBadge({
  value,
  className,
  tone,
  withDot = true,
}: {
  value: string;
  className?: string;
  tone?: Tone;
  withDot?: boolean;
}) {
  const resolvedTone = tone ?? STATUS_TONES[value] ?? "slate";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset",
        TONE_CLASSES[resolvedTone],
        className,
      )}
    >
      {withDot && (
        <span className={cn("size-1.5 rounded-full", DOT_CLASSES[resolvedTone])} />
      )}
      {statusLabel(value)}
    </span>
  );
}
