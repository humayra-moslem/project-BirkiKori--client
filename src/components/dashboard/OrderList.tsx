"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Swal from "sweetalert2";
import { apiGet, apiPatch, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { EmptyState, ErrorBanner, StatusBadge, btnGhost } from "@/components/dashboard/ui";
import type { Order, OrderStatus } from "@/types/market";

const FILTERS: { label: string; value: "" | OrderStatus }[] = [
  { label: "All", value: "" }, { label: "Pending", value: "pending" }, { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" }, { label: "Delivered", value: "delivered" }, { label: "Cancelled", value: "cancelled" },
];

export function OrderList({ endpoint, mode, emptyText }: { endpoint: string; mode: "buyer" | "seller"; emptyText: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"" | OrderStatus>("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const qs = filter ? `?status=${filter}` : "";
      setOrders(await apiGet<Order[]>(`${endpoint}${qs}`));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load orders");
    } finally { setLoading(false); }
  }, [endpoint, filter]);

  useEffect(() => { load(); }, [load]);

  const act = async (o: Order, status: "shipped" | "delivered" | "cancelled") => {
    const verb = status === "shipped" ? "Mark as shipped" : status === "delivered" ? "Mark as delivered" : "Cancel this order";
    const confirm = await Swal.fire({
      title: `${verb}?`, text: `${o.listingTitle} — ${formatBDT(o.amount)}`, icon: status === "cancelled" ? "warning" : "question",
      showCancelButton: true, confirmButtonText: verb, confirmButtonColor: status === "cancelled" ? "#dc2626" : "#065f46",
    });
    if (!confirm.isConfirmed) return;
    setBusyId(o._id);
    try {
      await apiPatch(`/api/orders/${o._id}/status`, { status });
      await Swal.fire({ icon: "success", title: `Order ${status}`, confirmButtonColor: "#065f46" });
      load();
    } catch (e) {
      await Swal.fire({ icon: "error", title: "Could not update order", text: e instanceof ApiError ? e.message : "Try again", confirmButtonColor: "#065f46" });
    } finally { setBusyId(""); }
  };

  const canShip = (o: Order) => mode === "seller" && o.status === "confirmed";
  const canDeliver = (o: Order) => mode === "buyer" && o.status === "shipped";
  const canCancel = (o: Order) => ["pending", "confirmed"].includes(o.status);

  return (
    <div className="space-y-5">
      {error && <ErrorBanner message={error} />}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.label} type="button" onClick={() => setFilter(f.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filter === f.value ? "bg-emerald-800 text-white shadow" : "border border-stone-300 bg-white text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"}`}>
            {f.label}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders here yet" text={emptyText} />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <article key={o._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                {o.listingImage ? <Image src={o.listingImage} alt="" fill unoptimized className="object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-stone-400">No photo</div>}
              </div>
              <div className="min-w-44 flex-1">
                <p className="font-bold">{o.listingTitle}</p>
                <p className="text-xs text-stone-400">Order #{o._id.slice(-8)} · {new Date(o.createdAt).toLocaleDateString()}</p>
                <p className="mt-1 text-sm text-stone-500">{mode === "seller" ? `Buyer: ${o.buyerName || o.buyerEmail || "—"}` : `Seller: ${o.sellerName || "—"}`} · <span className="font-bold text-emerald-800 dark:text-emerald-300">{formatBDT(o.amount)}</span></p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={o.status} />
                <StatusBadge status={o.paymentStatus} />
                {canShip(o) && <button type="button" disabled={busyId === o._id} onClick={() => act(o, "shipped")} className={btnGhost}>Mark shipped</button>}
                {canDeliver(o) && <button type="button" disabled={busyId === o._id} onClick={() => act(o, "delivered")} className={btnGhost}>Mark delivered</button>}
                {canCancel(o) && <button type="button" disabled={busyId === o._id} onClick={() => act(o, "cancelled")} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60">Cancel</button>}
                <Link href={`/dashboard/${mode === "seller" ? "seller/sales" : "user/orders"}/${o._id}`} className={btnGhost}>Details</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
