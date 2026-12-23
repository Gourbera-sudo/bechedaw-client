"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  Sparkles,
  Store,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/button-link";
import { UserAvatar } from "@/components/user-avatar";
import { useAuth, dashboardPathFor, displayName } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { apiFetch, formatDate } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isPending, isAdmin, isApprovedSeller, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{
          success: boolean;
          data: { notifications: NotificationItem[]; unreadCount: number };
        }>("/api/notifications", { auth: true });
        if (active) {
          setNotifications(res.data.notifications);
          setUnreadCount(res.data.unreadCount);
        }
      } catch {
        // notifications are non-critical
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated, pathname]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = search.trim();
    router.push(query ? `/listings?q=${encodeURIComponent(query)}` : "/listings");
    setMobileOpen(false);
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const markAllRead = async () => {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH", auth: true });
      setNotifications((items) => items.map((item) => ({ ...item, read: true })));
      setUnreadCount(0);
    } catch {
      toast.error("Could not update notifications");
    }
  };

  const clearNotification = async (item: NotificationItem) => {
    try {
      await apiFetch(`/api/notifications/${item.id}`, { method: "DELETE", auth: true });
      setNotifications((items) => items.filter((n) => n.id !== item.id));
      if (!item.read) setUnreadCount((count) => Math.max(0, count - 1));
    } catch {
      toast.error("Could not clear notification");
    }
  };

  const clearAllNotifications = async () => {
    try {
      await apiFetch("/api/notifications", { method: "DELETE", auth: true });
      setNotifications([]);
      setUnreadCount(0);
    } catch {
      toast.error("Could not clear notifications");
    }
  };

  const openNotification = async (item: NotificationItem) => {
    if (!item.read) {
      try {
        await apiFetch(`/api/notifications/${item.id}/read`, {
          method: "PATCH",
          auth: true,
        });
        setNotifications((items) =>
          items.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      } catch {
        // keep navigation working even if marking read fails
      }
    }
    if (item.link) router.push(item.link);
  };

  const dashboardHref = dashboardPathFor(user);
  const profileHref = isAdmin
    ? "/dashboard/admin/profile"
    : user?.role === "seller"
      ? "/dashboard/seller/profile"
      : "/dashboard/user/profile";
  const ordersHref =
    user?.role === "seller"
      ? "/dashboard/seller/purchases"
      : user?.role === "admin"
        ? "/dashboard/admin/orders"
        : "/dashboard/user/orders";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="page-shell flex h-16 items-center gap-3 lg:h-[4.5rem] lg:gap-5">
        <Logo className="mr-1" />

        <nav className="hidden items-center gap-0.5 xl:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground",
                isActive(link.href) && "bg-secondary text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="relative ml-auto hidden max-w-xs flex-1 md:block lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search pre-loved goods…"
            aria-label="Search listings"
            className="h-10 rounded-full border-border/80 bg-card pl-9 pr-3 shadow-none"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ButtonLink
            href="/assistant"
            variant="ghost"
            className="hidden h-10 rounded-full px-3 text-sm font-medium text-primary hover:bg-primary/8 lg:inline-flex"
          >
            <Sparkles className="size-4" />
            AI Assistant
          </ButtonLink>

          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-secondary" />
          ) : isAuthenticated && user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="relative size-10 rounded-full"
                      aria-label="Notifications"
                    />
                  }
                >
                  <Bell className="size-[1.15rem]" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-brand-saffron text-[10px] font-bold text-brand-ink">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 rounded-xl p-2">
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                    <p className="font-heading text-sm font-semibold">Notifications</p>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => void clearAllNotifications()}
                          className="inline-flex items-center gap-1 text-xs font-medium text-destructive hover:underline"
                        >
                          <Trash2 className="size-3.5" /> Clear all
                        </button>
                      )}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                        You&apos;re all caught up.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className={cn(
                            "group flex items-stretch rounded-lg transition-colors hover:bg-secondary",
                            !item.read && "bg-accent/45",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => openNotification(item)}
                            className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg px-2.5 py-2 text-left"
                          >
                            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                              {!item.read && (
                                <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                              )}
                              {item.title}
                            </span>
                            <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {item.message}
                            </span>
                            <span className="text-[11px] text-muted-foreground/80">
                              {formatDate(item.createdAt)}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              void clearNotification(item);
                            }}
                            aria-label={`Clear notification: ${item.title}`}
                            title="Clear notification"
                            className="flex w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-border/80 bg-card py-1 pl-1 pr-2.5 transition-colors hover:bg-secondary/60"
                      aria-label="Account menu"
                    />
                  }
                >
                  <UserAvatar
                    name={displayName(user)}
                    src={user.profileImage ?? user.image}
                    size="default"
                  />
                  <span className="hidden max-w-24 truncate text-sm font-medium sm:inline">
                    {user.name.split(" ")[0]}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="px-2 py-1.5">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {displayName(user)}
                      </span>
                      <span className="block truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="rounded-lg px-2 py-2"
                    onClick={() => router.push(dashboardHref)}
                  >
                    <LayoutDashboard className="size-4" /> Dashboard
                  </DropdownMenuItem>
                  {isApprovedSeller && (
                    <DropdownMenuItem
                      className="rounded-lg px-2 py-2"
                      onClick={() => router.push("/dashboard/seller/listings")}
                    >
                      <Store className="size-4" /> My Listings
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className="rounded-lg px-2 py-2"
                    onClick={() => router.push(ordersHref)}
                  >
                    <Package className="size-4" /> My Orders
                  </DropdownMenuItem>
                  {user.role !== "admin" && (
                    <DropdownMenuItem
                      className="rounded-lg px-2 py-2"
                      onClick={() => router.push("/dashboard/user/wishlist")}
                    >
                      <Heart className="size-4" /> Wishlist
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className="rounded-lg px-2 py-2"
                    onClick={() => router.push(profileHref)}
                  >
                    <Settings className="size-4" /> Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    className="rounded-lg px-2 py-2"
                    onClick={() => void logout()}
                  >
                    <LogOut className="size-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <ButtonLink
                href="/login"
                variant="ghost"
                className="hidden h-10 rounded-full px-4 text-sm font-medium sm:inline-flex"
              >
                Login
              </ButtonLink>
              <ButtonLink
                href="/register"
                className="hidden h-10 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 sm:inline-flex"
              >
                <UserPlus className="size-4" />
                Register
              </ButtonLink>
            </>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-full xl:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[19rem] p-0">
              <SheetHeader className="border-b border-border/70 px-5 py-5">
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <Logo />
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 pb-6">
                <form onSubmit={submitSearch} className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search listings…"
                    aria-label="Search listings"
                    className="h-11 rounded-full bg-card pl-9"
                  />
                </form>

                <nav className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                        isActive(link.href) && "bg-secondary text-foreground",
                      )}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    href="/assistant"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[15px] font-medium text-primary hover:bg-primary/8"
                  >
                    <Sparkles className="size-4" /> AI Assistant
                  </Link>
                </nav>

                {isAuthenticated && user ? (
                  <div className="mt-auto space-y-2 rounded-2xl border border-border/80 bg-card p-3">
                    <div className="flex items-center gap-3 px-1 pb-2">
                      <UserAvatar
                        name={displayName(user)}
                        src={user.profileImage ?? user.image}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{displayName(user)}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <ButtonLink
                      href={dashboardHref}
                      onClick={() => setMobileOpen(false)}
                      variant="secondary"
                      className="h-10 w-full justify-start rounded-xl"
                    >
                      <LayoutDashboard className="size-4" /> Dashboard
                    </ButtonLink>
                    <Button
                      variant="ghost"
                      className="h-10 w-full justify-start rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => {
                        setMobileOpen(false);
                        void logout();
                      }}
                    >
                      <LogOut className="size-4" /> Logout
                    </Button>
                  </div>
                ) : (
                  <div className="mt-auto grid grid-cols-2 gap-2">
                    <ButtonLink
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      variant="outline"
                      className="h-11 rounded-full"
                    >
                      Login
                    </ButtonLink>
                    <ButtonLink
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="h-11 rounded-full"
                    >
                      Register
                    </ButtonLink>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
