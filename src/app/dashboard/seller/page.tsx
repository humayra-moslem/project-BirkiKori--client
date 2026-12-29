"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock3, Package, ReceiptText, Truck, Wallet, XCircle } from "lucide-react";
import { apiGet, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/roles";
import { ErrorBanner, StatCard, StatusBadge, cardCls, btnPrimary } from "@/components/dashboard/ui";
import type { AppUser, Order } from "@/types/market";

interface SellerStats {
  totalListings: number; activeListings: number; pendingListings: number; soldListings: number; rejectedListings: number;
  totalOrders: number; revenue: number; pendingShipments: number; monthlySales: { _id: string; count: number; total: number }[]; recentOrders: Order[];
}

function SellerOverviewInner() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get("tab");

  // /dashboard/seller?tab=listings|products|sales|... lands on the same tab's page.
  useEffect(() => {
    const targets: Record<string, string> = {
      listings: "/dashboard/seller/listings",
      products: "/dashboard/seller/listings",
      create: "/dashboard/seller/listings/create",
      sales: "/dashboard/seller/sales",
      purchases: "/dashboard/seller/purchases",
      profile: "/dashboard/seller/profile",
    };
    if (tabParam && targets[tabParam]) router.replace(targets[tabParam]);
  }, [tabParam, router]);
  const [me, setMe] = useState<AppUser | null>(null);
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<AppUser>("/api/me").then(setMe).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load"));
  }, []);

  useEffect(() => {
    if (me?.sellerStatus === "approved") {
      apiGet<SellerStats>("/api/dashboard/seller").then(setStats).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load seller stats"));
    }
  }, [me]);

  if (error) return <ErrorBanner message={error} />;
  if (!me) return <div className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  if (me.sellerStatus !== "approved") {
    const rejected = me.sellerStatus === "rejected";
    return (
      <div className="space-y-5">
        <div className={`${cardCls} space-y-3`}>
          {rejected ? (
            <>
              <p className="flex items-center gap-2 font-bold text-red-600"><XCircle /> Application rejected</p>
              <p className="text-sm text-stone-500">Your seller application was rejected, so you remain a buyer. You can submit a new application with corrected details.</p>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 font-bold text-amber-600"><Clock3 /> Application pending approval</p>
              <p className="text-sm text-stone-500">
                {me.businessName ? <>“{me.businessName}” is awaiting admin review. </> : "Complete your seller application so an admin can review it. "}
                You can still buy anything on BikriKori while you wait.
              </p>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            <Link href="/become-seller" className={btnPrimary}>{rejected ? "Apply again" : "View / complete application"}</Link>
            <Link href="/dashboard/seller/purchases" className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold dark:border-stone-700">My purchases</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;

  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-500">
        Welcome back{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""} — {me.businessName || "your shop"}, sales and listings at a glance.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Total listings" value={stats.totalListings} tone="green" />
        <StatCard icon={Package} label={`Active (${stats.pendingListings} pending)`} value={stats.activeListings} tone="stone" />
        <StatCard icon={ReceiptText} label={`Orders received (${stats.soldListings} sold)`} value={stats.totalOrders} tone="amber" />
        <StatCard icon={Wallet} label="Revenue (paid)" value={formatBDT(stats.revenue)} tone="green" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={cardCls}>
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-extrabold"><Truck size={18} /> Pending shipments</h3>
            <span className="text-2xl font-extrabold text-amber-600">{stats.pendingShipments}</span>
          </div>
          <p className="mt-1 text-sm text-stone-500">Paid orders waiting for you to mark shipped.</p>
          <Link href="/dashboard/seller/sales" className="mt-3 inline-block text-sm font-bold text-emerald-800 underline dark:text-emerald-300">Go to My Sales</Link>
          {stats.monthlySales.length > 0 && (
            <ul className="mt-4 space-y-1.5 text-sm">
              {stats.monthlySales.map((m) => (
                <li key={m._id} className="flex justify-between"><span className="text-stone-500">{m._id}</span><span className="font-semibold">{m.count} sale(s) · {formatBDT(m.total)}</span></li>
              ))}
            </ul>
          )}
        </section>
        <section className={cardCls}>
          <h3 className="font-extrabold">Recent orders</h3>
          {stats.recentOrders.length === 0 ? <p className="mt-2 text-sm text-stone-500">No sales yet — share your listings to get your first order.</p> : (
            <ul className="mt-2 divide-y divide-stone-100 dark:divide-stone-800">
              {stats.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0"><p className="truncate text-sm font-bold">{o.listingTitle}</p><p className="text-xs text-stone-400">{o.buyerName || o.buyerEmail} · {formatBDT(o.amount)}</p></div>
                  <StatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function SellerOverview() {
  return (
    <Suspense fallback={<div className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}>
      <SellerOverviewInner />
    </Suspense>
  );
}
