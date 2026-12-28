"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { btnGhost, btnPrimary } from "@/components/dashboard/ui";

function CancelInner() {
  const orderId = useSearchParams().get("orderId") || "";
  return (
    <div className="mx-auto max-w-lg px-5 py-16 text-center">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-xl dark:border-stone-800 dark:bg-stone-900 sm:p-10">
        <XCircle size={56} className="mx-auto text-red-500" />
        <h1 className="mt-5 text-2xl font-extrabold">Checkout cancelled</h1>
        <p className="mt-2 text-sm leading-6 text-stone-500">
          No payment was taken. Your order is still saved as <strong>pending / unpaid</strong> and
          your account is untouched — you can retry payment from the order whenever you&apos;re ready.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"} className={btnPrimary}>Back to my order</Link>
          <Link href="/browse" className={btnGhost}>Keep browsing</Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-stone-400">Loading…</div>}>
      <CancelInner />
    </Suspense>
  );
}
