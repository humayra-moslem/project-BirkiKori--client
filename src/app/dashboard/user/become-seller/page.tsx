"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Clock3, XCircle } from "lucide-react";
import BecomeSellerPage from "@/app/become-seller/page";
import { apiGet } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { isApprovedSeller } from "@/lib/roles";

/** Buyer-dashboard entry to the same seller-application flow as /become-seller. */
export default function BecomeSellerDashboardPage() {
  const { data: session } = useSession();
  const [checked, setChecked] = useState(false);
  const user = session?.user as { role?: string; sellerStatus?: string } | undefined;

  useEffect(() => {
    if (!user) return;
    // Re-check seller status from the API (session claims can lag after admin approval).
    apiGet<{ role: string; sellerStatus?: string }>("/api/me").then(() => setChecked(true)).catch(() => setChecked(true));
  }, [user]);

  if (user && isApprovedSeller(user)) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
        <p className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300"><BadgeCheck /> You&apos;re an approved seller.</p>
        <Link href="/dashboard/seller" className="mt-3 inline-flex rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white">Open seller dashboard</Link>
      </div>
    );
  }
  if (user && !checked) return <p className="text-stone-400">Checking your seller status…</p>;
  return <BecomeSellerPage />;
}
