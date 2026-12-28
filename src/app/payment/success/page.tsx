"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import { apiPost, ApiError } from "@/lib/api";
import { btnGhost, btnPrimary } from "@/components/dashboard/ui";

type State = "verifying" | "success" | "pending" | "failed";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const orderId = params.get("orderId") || "";
  const [state, setState] = useState<State>("verifying");
  const [message, setMessage] = useState("");
  const attempts = useRef(0);

  const verify = useCallback(async () => {
    if (!sessionId) { setState("failed"); setMessage("Missing Stripe checkout session. Please open your order and retry payment."); return; }
    setState("verifying"); setMessage("");
    attempts.current += 1;
    try {
      // The server retrieves the session from Stripe itself and verifies amount/order/buyer.
      // Verification is idempotent — repeating it can never double-charge or double-process.
      const r = await apiPost<{ paid: boolean; order?: { _id?: string } }>("/api/payments/verify", { sessionId });
      if (r.paid) { setState("success"); return; }
      if (attempts.current < 3) {
        setState("pending");
        setMessage("Stripe hasn't confirmed this payment yet. We'll check again automatically…");
        setTimeout(() => verify(), 4000);
        return;
      }
      setState("pending");
      setMessage("Payment is still being confirmed by Stripe. Your order stays pending — open it later and we'll re-check safely.");
    } catch (e) {
      // A failed/timed-out verify call must NOT clear the login session or mark anything paid/failed.
      if (attempts.current < 2) { setTimeout(() => verify(), 3000); return; }
      setState("failed");
      setMessage(e instanceof ApiError ? `${e.message} — you can safely retry; verification is idempotent.` : "Verification failed. Please retry — your login/session is unaffected.");
    }
  }, [sessionId]);

  useEffect(() => { const t = setTimeout(() => verify(), 300); return () => clearTimeout(t); }, [verify]);

  return (
    <div className="mx-auto max-w-lg px-5 py-16 text-center">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-xl dark:border-stone-800 dark:bg-stone-900 sm:p-10">
        {state === "verifying" && (
          <>
            <Loader2 size={52} className="mx-auto animate-spin text-emerald-700" />
            <h1 className="mt-5 text-2xl font-extrabold">Verifying your payment…</h1>
            <p className="mt-2 text-sm text-stone-500">Our server is confirming the payment directly with Stripe. A few seconds, please — don&apos;t worry, you stay signed in.</p>
          </>
        )}
        {state === "pending" && (
          <>
            <Loader2 size={52} className="mx-auto animate-spin text-amber-500" />
            <h1 className="mt-5 text-2xl font-extrabold">Still confirming…</h1>
            <p className="mt-2 text-sm text-stone-500">{message}</p>
            <button type="button" onClick={() => { attempts.current = 0; verify(); }} className={`${btnPrimary} mt-6`}><RotateCcw size={16} /> Check again</button>
          </>
        )}
        {state === "success" && (
          <>
            <BadgeCheck size={56} className="mx-auto text-emerald-500" />
            <h1 className="mt-5 text-2xl font-extrabold">Payment confirmed!</h1>
            <p className="mt-2 text-sm text-stone-500">The seller has been notified and your order is confirmed. Track it any time in My Orders.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"} className={btnPrimary}>View my order</Link>
              <Link href="/browse" className={btnGhost}>Continue shopping</Link>
            </div>
          </>
        )}
        {state === "failed" && (
          <>
            <TriangleAlert size={56} className="mx-auto text-red-500" />
            <h1 className="mt-5 text-2xl font-extrabold">We couldn&apos;t verify that payment</h1>
            <p className="mt-2 text-sm text-stone-500">{message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => { attempts.current = 0; verify(); }} className={btnPrimary}><RotateCcw size={16} /> Retry verification</button>
              <Link href="/dashboard/user/orders" className={btnGhost}>My orders</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-stone-400">Loading…</div>}>
      <SuccessInner />
    </Suspense>
  );
}
