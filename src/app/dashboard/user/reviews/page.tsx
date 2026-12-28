"use client";

import { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { apiDelete, apiGet, ApiError } from "@/lib/api";
import { EmptyState, ErrorBanner } from "@/components/dashboard/ui";
import type { Review } from "@/types/market";

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");

  const load = () => apiGet<Review[]>("/api/reviews/mine").then(setReviews).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load reviews"));
  useEffect(() => { load(); }, []);

  const remove = async (r: Review) => {
    const c = await Swal.fire({ title: "Delete this review?", icon: "warning", showCancelButton: true, confirmButtonText: "Delete", confirmButtonColor: "#dc2626" });
    if (!c.isConfirmed) return;
    try { await apiDelete(`/api/reviews/${r._id}`); load(); } catch (e) { Swal.fire({ icon: "error", text: e instanceof ApiError ? e.message : "", confirmButtonColor: "#065f46" }); }
  };

  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">My Reviews</h2><p className="text-sm text-stone-500">One review per delivered order.</p></div>
      {error && <ErrorBanner message={error} />}
      {reviews.length === 0 && !error ? <EmptyState title="No reviews yet" text="After an order is delivered you can review the seller here." /> : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <article key={r._id} className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
              <div>
                <p className="flex gap-0.5 text-amber-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</p>
                <p className="mt-1 text-sm">{r.comment || "—"}</p>
                <p className="mt-1 text-xs text-stone-400">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
              <button type="button" aria-label="Delete review" onClick={() => remove(r)} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
