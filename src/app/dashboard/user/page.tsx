"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, MessageSquareQuote, ShoppingBag, Wallet } from "lucide-react";
import { apiGet } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/roles";
import { ErrorBanner, StatCard, StatusBadge, cardCls } from "@/components/dashboard/ui";
import type { Order, Review } from "@/types/market";

interface BuyerStats { totalOrders: number; totalSpent: number; wishlistCount: number; recentOrders: Order[]; recentReviews: Review[] }

function UserOverviewInner() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get("tab");

  // /dashboard/user?tab=orders|wishlist|... lands on the same tab's page.
  useEffect(() => {
    const targets: Record<string, string> = {
      orders: "/dashboard/user/orders",
      wishlist: "/dashboard/user/wishlist",
      reviews: "/dashboard/user/reviews",
      "become-seller": "/dashboard/user/become-seller",
      profile: "/dashboard/user/profile",
    };
    if (tabParam && targets[tabParam]) router.replace(targets[tabParam]);
  }, [tabParam, router]);
  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<BuyerStats>("/api/dashboard/buyer").then(setStats).catch((e) => setError(e instanceof Error ? e.message : "Failed to load dashboard"));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!stats) return <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;

  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-500">
        Welcome{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""} — your BikriKori activity at a glance.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={ShoppingBag} label="Total orders" value={stats.totalOrders} tone="green" />
        <StatCard icon={Wallet} label="Total spent (paid)" value={formatBDT(stats.totalSpent)} tone="amber" />
        <StatCard icon={Heart} label="Wishlist items" value={stats.wishlistCount} tone="red" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${cardCls}`}>
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold">Recent orders</h3>
            <Link href="/dashboard/user/orders" className="text-sm font-bold text-emerald-800 hover:underline dark:text-emerald-300">View all</Link>
          </div>
          {stats.recentOrders.length === 0 ? <p className="mt-3 text-sm text-stone-500">No orders yet. <Link href="/browse" className="font-bold text-emerald-800 underline">Browse listings</Link></p> : (
            <ul className="mt-3 divide-y divide-stone-100 dark:divide-stone-800">
              {stats.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/dashboard/user/orders/${o._id}`} className="min-w-0">
                    <p className="truncate text-sm font-bold hover:text-emerald-800">{o.listingTitle}</p>
                    <p className="text-xs text-stone-400">{formatBDT(o.amount)}</p>
                  </Link>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={`${cardCls}`}>
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-extrabold"><MessageSquareQuote size={18} /> Recent reviews</h3>
            <Link href="/dashboard/user/reviews" className="text-sm font-bold text-emerald-800 hover:underline dark:text-emerald-300">My reviews</Link>
          </div>
          {stats.recentReviews.length === 0 ? <p className="mt-3 text-sm text-stone-500">Reviews you leave after delivery will appear here.</p> : (
            <ul className="mt-3 space-y-3">
              {stats.recentReviews.map((r) => (
                <li key={r._id} className="text-sm">
                  <span className="font-bold">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>{" "}
                  <span className="text-stone-500">{r.comment || "—"}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function UserOverview() {
  return (
    <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}>
      <UserOverviewInner />
    </Suspense>
  );
}
