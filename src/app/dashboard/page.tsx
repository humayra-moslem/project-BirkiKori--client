"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/roles";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as { role?: string; sellerStatus?: string } | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace("/sign-in?callbackUrl=%2Fdashboard");
    else router.replace(getDashboardPath(user));
  }, [isPending, user, router]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}
    </div>
  );
}
