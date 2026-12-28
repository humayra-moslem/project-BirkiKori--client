"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { apiDelete, apiGet, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import { EmptyState, ErrorBanner, StatusBadge, btnGhost, btnPrimary } from "@/components/dashboard/ui";
import type { Listing } from "@/types/market";

const FILTERS = ["", "approved", "pending", "sold", "rejected"] as const;

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("");
  const [deletingId, setDeletingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const qs = filter ? `?status=${filter}&limit=50` : "?limit=50";
      const d = await apiGet<{ listings: Listing[] }>(`/api/listings/mine${qs}`);
      setListings(d.listings || []);
    } catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load listings"); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const remove = async (l: Listing) => {
    const c = await Swal.fire({ title: "Delete this listing?", text: l.title, icon: "warning", showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#dc2626" });
    if (!c.isConfirmed) return;
    setDeletingId(l._id);
    try { await apiDelete(`/api/listings/${l._id}`); load(); }
    catch (e) { Swal.fire({ icon: "error", text: e instanceof ApiError ? e.message : "", confirmButtonColor: "#065f46" }); }
    finally { setDeletingId(""); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold">My Listings</h2><p className="text-sm text-stone-500">New listings go public after admin approval.</p></div>
        <Link href="/dashboard/seller/listings/create" className={btnPrimary}><PlusCircle size={17} /> Create listing</Link>
      </div>
      {error && <ErrorBanner message={error} />}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f || "all"} type="button" onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${filter === f ? "bg-emerald-800 text-white" : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"}`}>{f || "All"}</button>
        ))}
      </div>
      {loading ? <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>
        : listings.length === 0 ? <EmptyState title="No listings yet" text="Create your first listing — it will be pending until an admin approves it." />
        : (
          <div className="space-y-3">
            {listings.map((l) => {
              const img = l.image || l.images?.[0];
              return (
                <article key={l._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                    {img ? <Image src={img} alt="" fill unoptimized className="object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-stone-400">No photo</div>}
                  </div>
                  <div className="min-w-44 flex-1">
                    <p className="font-bold">{l.title}</p>
                    <p className="text-sm text-stone-500">{formatBDT(l.price)} · {l.category} · <span className="inline-flex items-center gap-1"><Eye size={13} /> {l.views || 0}</span></p>
                  </div>
                  <StatusBadge status={l.status} />
                  <div className="flex gap-2">
                    <Link href={`/dashboard/seller/listings/${l._id}/edit`} className={btnGhost}><Pencil size={15} /> Edit</Link>
                    <button type="button" disabled={deletingId === l._id} onClick={() => remove(l)} className="rounded-xl border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"><Trash2 size={15} /></button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
    </div>
  );
}
