"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, Tag, UserRound, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardPath, normalizeRole } from "@/lib/roles";
import { ThemeToggle } from "@/components/theme-toggle";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-[#073B36] text-amber-400 shadow-sm"><Tag size={21} /></span>
      <span className="text-xl font-extrabold tracking-tight text-stone-900 dark:text-white">
        Bikri<span className="text-emerald-700 dark:text-emerald-400">Kori</span><span className="text-stone-400">.com</span>
      </span>
    </Link>
  );
}

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState("");

  if (pathname?.startsWith("/dashboard")) return null;

  const user = session?.user as { name?: string; email?: string; image?: string | null; role?: string; sellerStatus?: string } | undefined;
  const role = normalizeRole(user?.role);
  const dashboardPath = getDashboardPath(user);

  const handleLogout = async () => { await signOut(); setOpen(false); setMenuOpen(false); router.replace("/"); router.refresh(); };
  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/browse?search=${encodeURIComponent(q.trim())}` : "/browse");
    setMenuOpen(false);
  };

  const dropdownLinks = [
    { label: "Dashboard", href: dashboardPath, icon: LayoutDashboard },
    ...(role === "seller" ? [{ label: "My Listings", href: "/dashboard/seller/listings", icon: Package }] : []),
    { label: "My Orders", href: role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders", icon: ShoppingBag },
    ...(role === "user" ? [{ label: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart }] : []),
    { label: "Profile Settings", href: role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile", icon: UserRound },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-950/95">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 lg:px-8">
        <Logo />
        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-600 transition hover:bg-emerald-50 hover:text-emerald-800 dark:text-stone-300 dark:hover:bg-stone-800">{l.label}</Link>
          ))}
        </div>
        <form onSubmit={submitSearch} className="relative hidden w-56 xl:block">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-stone-300 bg-stone-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-900" />
        </form>
        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <span className="text-sm text-stone-400">Loading…</span>
          ) : !user ? (
            <>
              <Link href="/sign-in" className="text-sm font-semibold text-stone-600 hover:text-emerald-800 dark:text-stone-200">Login</Link>
              <Link href="/register" className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700">Sign Up</Link>
            </>
          ) : (
            <div className="relative">
              <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-2.5 rounded-full p-1 transition hover:bg-stone-100 dark:hover:bg-stone-800">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="size-10 rounded-full object-cover" />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full bg-emerald-800 font-bold text-white">{(user.name || "U").charAt(0).toUpperCase()}</span>
                )}
                <span className="hidden text-left xl:block">
                  <span className="block max-w-32 truncate text-sm font-bold text-stone-900 dark:text-white">{user.name}</span>
                  <span className="block max-w-32 truncate text-xs capitalize text-stone-400">{role}{role === "seller" ? ` · ${user.sellerStatus || "pending"}` : ""}</span>
                </span>
                <ChevronDown size={16} className="text-stone-500" />
              </button>
              {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-900">
                  <div className="border-b border-stone-100 px-3 py-2 dark:border-stone-800">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-stone-400">{user.email}</p>
                  </div>
                  {dropdownLinks.map(({ label, href, icon: Icon }) => (
                    <Link key={label + href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-emerald-50 hover:text-emerald-800 dark:text-stone-200 dark:hover:bg-stone-800">
                      <Icon size={17} /> {label}
                    </Link>
                  ))}
                  <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-stone-800">
                    <LogOut size={17} /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button type="button" aria-label="Toggle menu" onClick={() => setMenuOpen((v) => !v)} className="rounded-xl p-2 text-stone-800 hover:bg-stone-100 dark:text-white dark:hover:bg-stone-800">
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </nav>
      {menuOpen && (
        <div className="border-t border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950 lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-3">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-stone-300 bg-stone-50 py-2.5 pl-9 pr-3 text-sm outline-none dark:border-stone-700 dark:bg-stone-900" />
          </form>
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-emerald-50 dark:text-stone-200">{l.label}</Link>
            ))}
            {!isPending && !user && (
              <>
                <Link href="/sign-in" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 dark:text-stone-200">Login</Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-xl bg-emerald-800 px-3 py-2.5 text-center text-sm font-semibold text-white">Sign Up</Link>
              </>
            )}
            {user && (
              <>
                {dropdownLinks.map(({ label, href, icon: Icon }) => (
                  <Link key={label + href} href={href} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 dark:text-stone-200">
                    <Icon size={16} /> {label}
                  </Link>
                ))}
                <button type="button" onClick={handleLogout} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600"><LogOut size={16} /> Logout</button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
