import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export function UserAvatar({
  name,
  src,
  className,
  size = "default",
  fallbackClassName,
}: {
  name: string;
  src?: string | null;
  className?: string;
  size?: "default" | "sm" | "lg";
  fallbackClassName?: string;
}) {
  return (
    <Avatar className={cn("bg-primary/10", className)} size={size}>
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback
        className={cn(
          "bg-primary text-primary-foreground font-semibold",
          fallbackClassName,
        )}
      >
        {initialsOf(name)}
      </AvatarFallback>
    </Avatar>
  );
}
