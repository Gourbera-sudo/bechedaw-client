import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      role="img"
      aria-label="Bechedaw logo"
      className={cn("h-9 w-9 shrink-0", className)}
    >
      <rect width="40" height="40" rx="12" fill="var(--primary)" />
      <path
        d="M11.5 9.5h7.7c4.6 0 7.7 2.4 7.7 6.1 0 2.3-1.3 4.1-3.4 5 2.7.9 4.4 2.9 4.4 5.7 0 4.2-3.4 6.9-8.6 6.9h-7.8V9.5Zm4.2 3.6v5.5h3c2.2 0 3.6-1 3.6-2.8 0-1.7-1.4-2.7-3.6-2.7h-3Zm0 8.8v5.7h3.6c2.5 0 4-1 4-2.9 0-1.9-1.5-2.8-4-2.8h-3.6Z"
        fill="var(--brand-cream)"
      />
      <circle cx="30.5" cy="10.5" r="4.6" fill="var(--brand-saffron)" />
    </svg>
  );
}

export function Logo({
  className,
  markClassName,
  showText = true,
}: {
  className?: string;
  markClassName?: string;
  showText?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Bechedaw.com home"
    >
      <LogoMark
        className={cn(
          "transition-transform duration-300 group-hover:-rotate-6",
          markClassName,
        )}
      />
      {showText && (
        <span className="font-heading text-[1.45rem] font-semibold leading-none tracking-tight text-foreground">
          bechedaw
          <span className="text-brand-saffron">.</span>
          <span className="text-sm font-medium text-muted-foreground">com</span>
        </span>
      )}
    </Link>
  );
}
