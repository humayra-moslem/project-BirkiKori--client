"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Download, Loader2, Star } from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { ErrorBanner, StatusBadge, btnGhost, btnPrimary, cardCls, inputCls } from "@/components/dashboard/ui";
import type { Order } from "@/types/market";

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"] as const;

export function OrderDetails({ id, mode }: { id: string; mode: "buyer" | "seller" }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    try { setOrder(await apiGet<Order>(`/api/orders/${id}`)); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load order"); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // If unpaid/pending, safely re-check Stripe status (no webhook needed).
  useEffect(() => {
    if (order?.paymentStatus === "unpaid" && order?.status === "pending") {
      const t = setTimeout(() => { apiGet(`/api/payments/status/${id}`).then(load).catch(() => {}); }, 2500);
      return () => clearTimeout(t);
    }
  }, [order, id, load]);

  const act = async (status: "shipped" | "delivered" | "cancelled") => {
    if (!order) return;
    const label = status === "shipped" ? "Mark shipped" : status === "delivered" ? "Mark as delivered" : "Cancel order";
    const c = await Swal.fire({ title: `${label}?`, text: order.listingTitle, icon: "question", showCancelButton: true, confirmButtonText: label, confirmButtonColor: "#065f46" });
    if (!c.isConfirmed) return;
    setBusy(status);
    try { await apiPatch(`/api/orders/${order._id}/status`, { status }); await load(); }
    catch (e) { Swal.fire({ icon: "error", title: "Could not update", text: e instanceof ApiError ? e.message : "", confirmButtonColor: "#065f46" }); }
    finally { setBusy(""); }
  };

  const retryPayment = async () => {
    if (!order) return;
    setBusy("pay");
    try {
      const addr = typeof order.shippingAddress === "string" ? order.shippingAddress : "Please update delivery address with seller chat";
      const { url } = await apiPost<{ url: string }>("/api/payments/create-checkout", { listingId: order.listingId, shippingAddress: addr });
      window.location.href = url;
    } catch (e) { Swal.fire({ icon: "error", title: "Could not restart payment", text: e instanceof ApiError ? e.message : "", confirmButtonColor: "#065f46" }); }
    finally { setBusy(""); }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setBusy("review");
    try {
      await apiPost("/api/reviews", { orderId: order._id, rating, comment });
      await Swal.fire({ icon: "success", title: "Review published", confirmButtonColor: "#065f46" });
      setComment(""); load();
    } catch (err) { Swal.fire({ icon: "error", title: "Could not publish review", text: err instanceof ApiError ? err.message : "", confirmButtonColor: "#065f46" }); }
    finally { setBusy(""); }
  };

  const downloadReceipt = async () => {
    if (!order) return;
    try {
      const r = await apiGet<Record<string, unknown>>(`/api/orders/${order._id}/receipt`);
      const text = ["BikriKori.com receipt", "─".repeat(28), ...Object.entries(r).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)].join("\n");
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      const a = document.createElement("a");
      a.href = url; a.download = `bikrikori-receipt-${order._id.slice(-8)}.txt`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { Swal.fire({ icon: "error", title: "Receipt unavailable", text: e instanceof ApiError ? e.message : "", confirmButtonColor: "#065f46" }); }
  };

  if (error) return <ErrorBanner message={error} />;
  if (!order) return <div className="h-40 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  const stepIdx = TIMELINE.indexOf(order.status as typeof TIMELINE[number]);

  return (
    <div className="space-y-5">
      <Link href={mode === "buyer" ? "/dashboard/user/orders" : "/dashboard/seller/sales"} className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">← Back to orders</Link>

      <div className={`${cardCls} flex flex-wrap items-center gap-4`}>
        <div className="relative size-20 overflow-hidden rounded-xl bg-stone-100">
          {order.listingImage ? <Image src={order.listingImage} alt="" fill unoptimized className="object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-stone-400">No photo</div>}
        </div>
        <div className="min-w-48 flex-1">
          <p className="text-lg font-extrabold">{order.listingTitle}</p>
          <p className="text-sm text-stone-500">Order #{order._id.slice(-8)} · {new Date(order.createdAt).toLocaleString()}</p>
          <p className="mt-1 text-sm">
            {mode === "buyer" ? <>Seller: <strong>{order.sellerName || order.sellerEmail}</strong></> : <>Buyer: <strong>{order.buyerName || order.buyerEmail}</strong></>}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-extrabold text-emerald-800 dark:text-emerald-300">{formatBDT(order.amount)}</p>
          <div className="mt-1 flex gap-2"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
        </div>
      </div>

      <div className={`${cardCls}`}>
        <h2 className="font-bold">Order timeline</h2>
        <ol className="mt-4 flex flex-wrap items-center gap-2">
          {TIMELINE.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${i <= stepIdx && order.status !== "cancelled" ? "bg-emerald-800 text-white" : "bg-stone-100 text-stone-500 dark:bg-stone-800"}`}>{s}</span>
              {i < TIMELINE.length - 1 && <span className="h-px w-6 bg-stone-300 dark:bg-stone-700" />}
            </li>
          ))}
          {order.status === "cancelled" && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-600">Cancelled</span>}
        </ol>
        {order.shippingAddress != null && String(order.shippingAddress) !== "" && (
          <p className="mt-4 text-sm text-stone-500"><strong className="text-stone-700 dark:text-stone-200">Delivery address:</strong> {typeof order.shippingAddress === "string" ? order.shippingAddress : JSON.stringify(order.shippingAddress)}</p>
        )}
        {order.transactionId && <p className="mt-1 break-all text-xs text-stone-400">Transaction: {order.transactionId}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {mode === "buyer" && order.status === "pending" && order.paymentStatus === "unpaid" && (
          <button type="button" disabled={busy === "pay"} onClick={retryPayment} className={btnPrimary}>{busy === "pay" ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />} Pay now</button>
        )}
        {mode === "seller" && order.status === "confirmed" && (
          <button type="button" disabled={busy === "shipped"} onClick={() => act("shipped")} className={btnPrimary}>{busy === "shipped" && <Loader2 size={16} className="animate-spin" />} Mark as shipped</button>
        )}
        {mode === "buyer" && order.status === "shipped" && (
          <button type="button" disabled={busy === "delivered"} onClick={() => act("delivered")} className={btnPrimary}>{busy === "delivered" && <Loader2 size={16} className="animate-spin" />} Mark as delivered</button>
        )}
        {["pending", "confirmed"].includes(order.status) && (
          <button type="button" disabled={!!busy} onClick={() => act("cancelled")} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50">Cancel order</button>
        )}
        {order.paymentStatus === "paid" && (
          <button type="button" onClick={downloadReceipt} className={btnGhost}><Download size={16} /> Download receipt</button>
        )}
      </div>

      {mode === "buyer" && order.status === "delivered" && !order.review && (
        <form onSubmit={submitReview} className={`${cardCls} space-y-3`}>
          <h2 className="font-bold">Leave a review</h2>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} star`} onClick={() => setRating(n)}>
                <Star size={26} className={n <= rating ? "text-amber-500" : "text-stone-300"} fill="currentColor" />
              </button>
            ))}
          </div>
          <textarea className={inputCls} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the item and seller? (optional)" />
          <button type="submit" disabled={busy === "review"} className={btnPrimary}>{busy === "review" && <Loader2 size={16} className="animate-spin" />} Publish review</button>
        </form>
      )}
      {order.review && (
        <div className={`${cardCls}`}>
          <h2 className="font-bold">Your review</h2>
          <p className="mt-1 flex gap-1 text-amber-500">{Array.from({ length: order.review.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">{order.review.comment}</p>
        </div>
      )}
    </div>
  );
}
