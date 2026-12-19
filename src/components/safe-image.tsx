"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function SafeImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src) && failedSrc === src;

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-2 bg-[linear-gradient(135deg,oklch(0.93_0.03_84),oklch(0.88_0.05_80))] text-primary/55",
          className,
        )}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="size-7" />
        <span className="px-3 text-center text-[11px] font-medium uppercase tracking-wider">
          Image unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={src ?? undefined}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src ?? null)}
      className={cn("h-full w-full object-cover", className, imgClassName)}
    />
  );
}
