import Link, { type LinkProps } from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ButtonLinkProps = LinkProps &
  Omit<ComponentProps<"a">, keyof LinkProps> &
  VariantProps<typeof buttonVariants> & { children?: ReactNode };

/**
 * A Next.js <Link> styled with the shared button variants.
 * Keeps navigation semantic (real anchor) while matching button styles.
 */
export function ButtonLink({
  variant = "default",
  size = "default",
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
