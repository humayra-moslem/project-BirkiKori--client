"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import { Heart, Trash2 } from "lucide-react";
import { apiDelete, apiGet, ApiError } from "@/lib/api";
import { ListingCard } from "@/components/marketplace/ListingCard";
import { EmptyState, ErrorBanner } from "@/components/dashboard/ui";
import type { Listing } from "@/types/market";

export default function WishlistPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setItems(await apiGet<Listing[]>("/api/wishlist")); }
    catch (e) { setError(e instanceof ApiError ? e.message : "Failed to load wishlist"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (l: Listing) => {
    const c = await Swal.fire({ title: "Remove from wishlist?", text: l.title, icon: "warning", showCancelButton: true, confirmButtonText: "Remove", confirmButtonColor: "#dc2626" });
    if (!c.isConfirmed) return;
    try { await apiDelete(`/api/wishlist/${l._id}`); load(); } catch { /* reload shows truth */ load(); }
  };

  return (
    <div className="space-y-5">
      <div><h2 className="flex items-center gap-2 text-2xl font-extrabold"><Heart className="text-red-500" fill="currentColor" size={24} /> Wishlist</h2><p className="text-sm text-stone-500">Items you&apos;re keeping an eye on.</p></div>
      {error && <ErrorBanner message={error} />}
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>
        : items.length === 0 ? <EmptyState title="Your wishlist is empty" text="Tap the heart on any listing to save it here." />
        : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((l) => (
              <div key={l._id} className="relative">
                <ListingCard listing={l} />
                <button type="button" aria-label={`Remove ${l.title}`} onClick={() => remove(l)} className="absolute right-3 top-14 rounded-full bg-white p-2 text-red-500 shadow hover:bg-red-50"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        )}
      <p className="text-sm"><Link href="/browse" className="font-bold text-emerald-800 underline dark:text-emerald-300">Browse more listings</Link></p>
    </div>
  );
}
