"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Bell, CircleDollarSign, Heart, Home, LayoutDashboard, LogOut, Menu, MessageSquareQuote,
  Package, PlusCircle, ReceiptText, Settings, ShoppingBag, Store, Tag, UserRound, Users,
  type LucideIcon,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import { apiGet } from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";
import type { NotificationItem } from "@/types/market";

export { normalizeRole };

type NavItem = { label: string; href: string; icon: LucideIcon; tab?: string };

const USER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard, tab: "overview" },
  { label: "My Orders", href: "/dashboard/user/orders?tab=orders", icon: ShoppingBag, tab: "orders" },
  { label: "Wishlist", href: "/dashboard/user/wishlist?tab=wishlist", icon: Heart, tab: "wishlist" },
  { label: "My Reviews", href: "/dashboard/user/reviews?tab=reviews", icon: MessageSquareQuote, tab: "reviews" },
  { label: "Become a Seller", href: "/dashboard/user/become-seller?tab=become-seller", icon: Store, tab: "become-seller" },
  { label: "Profile Settings", href: "/dashboard/user/profile?tab=profile", icon: UserRound, tab: "profile" },
];

const SELLER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, tab: "overview" },
  { label: "My Listings", href: "/dashboard/seller/listings?tab=listings", icon: Package, tab: "listings" },
  { label: "Create Listing", href: "/dashboard/seller/listings/create?tab=create", icon: PlusCircle, tab: "create" },
  { label: "My Sales", href: "/dashboard/seller/sales?tab=sales", icon: ReceiptText, tab: "sales" },
  { label: "My Purchases", href: "/dashboard/seller/purchases?tab=purchases", icon: ShoppingBag, tab: "purchases" },
  { label: "Profile Settings", href: "/dashboard/seller/profile?tab=profile", icon: Settings, tab: "profile" },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, tab: "overview" },
  { label: "Users", href: "/dashboard/admin?tab=users", icon: Users, tab: "users" },
  { label: "Seller Applications", href: "/dashboard/admin?tab=sellers", icon: Store, tab: "sellers" },
  { label: "Listings", href: "/dashboard/admin?tab=listings", icon: Package, tab: "listings" },
  { label: "Categories", href: "/dashboard/admin?tab=categories", icon: Tag, tab: "categories" },
  { label: "Orders", href: "/dashboard/admin?tab=orders", icon: ShoppingBag, tab: "orders" },
  { label: "Transactions", href: "/dashboard/admin?tab=payments", icon: CircleDollarSign, tab: "payments" },
  { label: "Reviews", href: "/dashboard/admin?tab=reviews", icon: MessageSquareQuote, tab: "reviews" },
];

/** Friendly `?tab=` aliases accepted on dashboard landing URLs (e.g. /dashboard/seller?tab=products). */
const TAB_ALIASES: Record<string, string> = {
  products: "listings",
  product: "listings",
  transactions: "payments",
  "seller-applications": "sellers",
  new: "create",
  settings: "profile",
};

/**
 * Single source of truth for the active dashboard tab, derived from the URL:
 * - Admin: same pathname for every tab, disambiguated by `?tab=`.
 * - Seller/User: longest matching pathname wins (so /listings/create beats
 *   /listings, and detail pages like /orders/:id stay under their section),
 *   with `?tab=` on the landing page honoured via aliases.
 * Driven by usePathname/useSearchParams, so clicks, refreshes, direct links
 * and browser back/forward all re-derive the same active tab.
 */
function getActiveNavItem(nav: NavItem[], pathname: string | null, tabParam: string | null): NavItem | undefined {
  const path = pathname || "";
  const wantedTab = (tabParam && TAB_ALIASES[tabParam]) || tabParam || "overview";
  const pathOf = (item: NavItem) => item.href.split("?")[0];
  const matches = nav.filter((item) => path === pathOf(item) || path.startsWith(`${pathOf(item)}/`));
  if (matches.length) {
    const longest = Math.max(...matches.map((item) => pathOf(item).length));
    const candidates = matches.filter((item) => pathOf(item).length === longest);
    if (candidates.length > 1) {
      return candidates.find((item) => (item.tab || "overview") === wantedTab) || candidates[0];
    }
    // Landing page for the dashboard (?tab=products etc.): the tab param names
    // the intended section even before its page takes over.
    const [only] = candidates;
    if (tabParam && path === pathOf(only)) {
      return nav.find((item) => item.tab === wantedTab) || only;
    }
    return only;
  }
  return nav.find((item) => item.tab === wantedTab) || nav[0];
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get("tab") ?? null;
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [notes, setNotes] = useState<NotificationItem[]>([]);
  const [showNotes, setShowNotes] = useState(false);

  const user = session?.user as { name?: string; email?: string; image?: string | null; role?: string; sellerStatus?: string } | undefined;
  const role = normalizeRole(user?.role);

  useEffect(() => {
    if (!isPending && !user) router.replace(`/sign-in?callbackUrl=${encodeURIComponent(pathname || "/dashboard")}`);
  }, [isPending, user, router, pathname]);

  useEffect(() => setMobileOpen(false), [pathname, tabParam]);

  useEffect(() => {
    if (!user) return;
    apiGet<NotificationItem[]>("/api/notifications/mine")
      .then((n) => { setNotes(n); setUnread(n.filter((x) => !x.isRead).length); })
      .catch(() => {});
  }, [user, pathname, tabParam]);

  const handleLogout = async () => { await signOut(); router.replace("/"); router.refresh(); };

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 dark:bg-stone-950">
        <div className="text-center">
          <div className="mx-auto size-12 animate-spin rounded-full border-4 border-stone-200 border-t-emerald-700" />
          <p className="mt-3 text-sm font-medium text-stone-500">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  const nav = role === "admin" ? ADMIN_NAV : role === "seller" ? SELLER_NAV : USER_NAV;
  const title = role === "admin" ? "Admin Dashboard" : role === "seller" ? "Seller Dashboard" : "My Dashboard";

  const activeItem = getActiveNavItem(nav, pathname, tabParam);
  const ActiveIcon = activeItem?.icon;
  // The become-seller page renders its own large heading; avoid a duplicate.
  const showTabHeading = pathname !== "/dashboard/user/become-seller";

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[#073B36] text-amber-400"><Tag size={20} /></span>
        <span className="text-lg font-extrabold tracking-tight">Bikri<span className="text-emerald-700 dark:text-emerald-400">Kori</span><span className="text-stone-400">.com</span></span>
      </Link>
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl bg-stone-50 p-3 dark:bg-stone-800">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="size-11 rounded-full object-cover" />
        ) : (
          <span className="flex size-11 items-center justify-center rounded-full bg-emerald-800 font-bold text-white">{(user.name || "U").charAt(0).toUpperCase()}</span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{user.name}</p>
          <p className="truncate text-xs text-stone-400">{user.email}</p>
          <span className="mt-1 inline-flex rounded-full bg-emerald-800 px-2 py-0.5 text-[10px] font-bold capitalize text-white">
            {role}{role === "seller" ? ` · ${user.sellerStatus || "pending"}` : ""}
          </span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = item === activeItem;
          return (
            <Link key={item.label + item.href} href={item.href} aria-current={active ? "page" : undefined} data-active={active || undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${active ? "bg-emerald-800 text-white shadow-sm" : "text-stone-600 hover:bg-emerald-50 hover:text-emerald-800 dark:text-stone-300 dark:hover:bg-stone-800"}`}>
              <Icon size={18} /> {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-stone-200 px-3 py-4 dark:border-stone-800">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">
          <Home size={18} /> Back to Home
        </Link>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-stone-800">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-stone-50 dark:bg-stone-950">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-stone-200 bg-white lg:block dark:border-stone-800 dark:bg-stone-900">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl dark:bg-stone-900">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 dark:border-stone-800 dark:bg-stone-950/95">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-xl p-2 hover:bg-stone-100 lg:hidden dark:hover:bg-stone-800"><Menu size={20} /></button>
            <h1 className="text-base font-extrabold sm:text-lg">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="relative">
              <button type="button" aria-label="Notifications" onClick={() => setShowNotes((v) => !v)} className="relative rounded-xl p-2 hover:bg-stone-100 dark:hover:bg-stone-800">
                <Bell size={20} />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">{unread}</span>}
              </button>
              {showNotes && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-stone-200 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-900">
                  <p className="px-3 py-2 text-sm font-bold">Notifications</p>
                  {notes.length === 0 ? <p className="px-3 pb-3 text-sm text-stone-400">No notifications yet.</p>
                    : notes.slice(0, 10).map((n) => (
                      <div key={n._id} className={`rounded-xl px-3 py-2 ${n.isRead ? "" : "bg-emerald-50 dark:bg-emerald-950/30"}`}>
                        <p className="text-sm font-bold">{n.title}</p>
                        <p className="text-xs leading-5 text-stone-500">{n.message}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
          {showTabHeading && activeItem && (
            <div className="mb-6">
              <h2 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {ActiveIcon && <ActiveIcon size={26} className="shrink-0 text-emerald-700 dark:text-emerald-400" />}
                {activeItem.label}
              </h2>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
