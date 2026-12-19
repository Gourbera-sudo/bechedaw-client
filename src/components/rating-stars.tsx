import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  className,
  starClassName,
}: {
  rating: number;
  className?: string;
  starClassName?: string;
}) {
  const rounded = Math.round(Number.isFinite(rating) ? rating : 0);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={`Rated ${Number(rating ?? 0).toFixed(1)} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden
          className={cn(
            "size-4",
            index < rounded
              ? "fill-brand-saffron text-brand-saffron"
              : "fill-transparent text-border",
            starClassName,
          )}
        />
      ))}
    </span>
  );
}
