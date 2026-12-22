"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Tags,
  Users,
} from "lucide-react";
import { useAuth, dashboardPathFor, displayName } from "@/components/auth-provider";
import { UserAvatar } from "@/components/user-avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

type Area = "user" | "seller" | "admin";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: Record<Area, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: ClipboardList },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/orders", label: "Sales & Orders", icon: ShoppingBag },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: Package },
    { href: "/dashboard/seller/profile", label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/seller-applications", label: "Seller Applications", icon: BadgeCheck },
    { href: "/dashboard/admin/listings", label: "Listings Moderation", icon: ClipboardList },
    { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Sellers", icon: Store },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: Settings },
  ],
};

const AREA_LABEL: Record<Area, string> = {
  user: "Buyer Dashboard",
  seller: "Seller Dashboard",
  admin: "Admin Dashboard",
};

const AREA_ROLE: Record<Area, Role> = {
  user: "user",
  seller: "seller",
  admin: "admin",
};

function areaFromPath(pathname: string): Area {
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  if (pathname.startsWith("/dashboard/seller")) return "seller";
  return "user";
}

function DashboardLoading() {
  return (
    <div className="page-shell flex min-h-[60vh] items-center justify-center py-20">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Preparing your dashboard…</p>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, isAuthenticated, logout } = useAuth();
  const area = areaFromPath(pathname);

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!user) return;
    if (AREA_ROLE[area] !== user.role) {
      router.replace(
        user.role === "admin"
          ? "/dashboard/admin"
          : user.role === "seller"
            ? "/dashboard/seller"
            : "/dashboard/user",
      );
    }
  }, [area, isPending, isAuthenticated, user, pathname, router]);

  if (isPending || !isAuthenticated || !user) {
    return <DashboardLoading />;
  }

  if (AREA_ROLE[area] !== user.role) {
    return <DashboardLoading />;
  }

  const navItems = NAV_ITEMS[area];
  const overviewHref = `/dashboard/${area}`;
  const profileHref = `/dashboard/${area}/profile`;
  const isActive = (href: string) => {
    if (href === overviewHref) return pathname === href;
    if (pathname === href) return true;
    // Keep the parent listing tab highlighted on its sub-pages (except create).
    if (href.endsWith("/listings") && pathname.startsWith(`${href}/`)) {
      return !pathname.startsWith(`${href}/create`);
    }
    return pathname.startsWith(`${href}/`);
  };

  const nav = (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <item.icon className="size-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="page-shell py-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4 rounded-3xl border border-border/80 bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3 rounded-2xl bg-secondary/70 p-3">
              <UserAvatar
                name={displayName(user)}
                src={user.profileImage ?? user.image}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{displayName(user)}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {AREA_LABEL[area]}
                </p>
              </div>
            </div>
            {nav}
            <div className="border-t border-border/70 pt-3">
              <Button
                variant="ghost"
                className="h-10 w-full justify-start rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => void logout()}
              >
                <LogOut className="size-4" /> Logout
              </Button>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          {/* Mobile header / nav */}
          <div className="rounded-3xl border border-border/80 bg-card p-4 shadow-sm lg:hidden">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <UserAvatar
                  name={displayName(user)}
                  src={user.profileImage ?? user.image}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{displayName(user)}</p>
                  <p className="truncate text-xs text-muted-foreground">{AREA_LABEL[area]}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => void logout()}
              >
                <LogOut className="size-4" /> Logout
              </Button>
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/80 bg-background text-muted-foreground",
                    )}
                  >
                    <item.icon className="size-3.5" /> {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <span>/</span>
            <Link href={dashboardPathFor(user)} className="hover:text-primary">
              {AREA_LABEL[area]}
            </Link>
            {pathname !== overviewHref && pathname !== profileHref && (
              <>
                <span>/</span>
                <span className="text-foreground">
                  {navItems.find((item) => isActive(item.href))?.label ?? "Details"}
                </span>
              </>
            )}
          </div>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
