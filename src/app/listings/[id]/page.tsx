"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Eye, Heart, Loader2, MapPin, ShieldCheck, Star, Store } from "lucide-react";
import Swal from "sweetalert2";
import Footer from "@/components/homepage/Footer";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/roles";
import { conditionLabel, type Listing } from "@/types/market";

export default function ListingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Listing["reviews"]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [wish, setWish] = useState(false);
  const [shipping, setShipping] = useState("");
  const [showBuy, setShowBuy] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    apiGet<Listing>(`/api/listings/${id}`)
      .then((l) => { setListing(l); setReviews(l.reviews || []); })
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load this listing"));
  }, [id]);

  useEffect(() => {
    if (!session?.user) return;
    apiGet<string[]>("/api/wishlist").then((ids) => setWish(Array.isArray(ids) && ids.some((x: unknown) => String((x as { _id?: string })?._id || x) === id))).catch(() => {});
  }, [session, id]);

  const toggleWish = async () => {
    if (!session?.user) return router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`);
    try {
      const r = await apiPost<{ added: boolean }>("/api/wishlist/toggle", { listingId: id });
      setWish(r.added);
    } catch (e) { Swal.fire({ icon: "error", title: "Could not update wishlist", text: e instanceof Error ? e.message : "", confirmButtonColor: "#065f46" }); }
  };

  const buyNow = async () => {
    if (!shipping.trim()) return Swal.fire({ icon: "error", title: "Delivery address required", text: "Tell the seller where to deliver (name, area, city, phone).", confirmButtonColor: "#065f46" });
    setBusy(true);
    try {
      const { url } = await apiPost<{ url: string }>("/api/payments/create-checkout", { listingId: id, shippingAddress: shipping.trim() });
      window.location.href = url;
    } catch (e) {
      setBusy(false);
      Swal.fire({ icon: "error", title: "Could not start checkout", text: e instanceof Error ? e.message : "Please try again", confirmButtonColor: "#065f46" });
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="text-2xl font-extrabold">Listing unavailable</p>
        <p className="mt-2 text-stone-500">{error} It may have been sold or removed.</p>
        <Link href="/browse" className="mt-6 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white">Browse listings</Link>
      </div>
    );
  }
  if (!listing) return <div className="mx-auto max-w-7xl px-5 py-16"><div className="aspect-[16/9] animate-pulse rounded-3xl bg-stone-200 dark:bg-stone-800" /></div>;

  const images = listing.images?.length ? listing.images : listing.image ? [listing.image] : [];
  const isOwn = session?.user && String((session.user as { id?: string }).id || (session.user as unknown as { _id?: string })._id || "") === String(listing.sellerId);
  const avgRating = reviews?.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div>
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <Link href="/browse" className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">← Back to browse</Link>
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-stone-100 dark:bg-stone-800">
              {images[activeImg] ? (
                <Image src={images[activeImg]} alt={listing.title} fill unoptimized className="object-cover" />
              ) : <div className="flex h-full items-center justify-center text-stone-400">No photo</div>}
              <span className="absolute left-4 top-4 rounded-full bg-[#073B36]/90 px-3 py-1 text-xs font-semibold text-white">{conditionLabel(listing.condition)}</span>
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2">
                {images.map((src, i) => (
                  <button key={i} type="button" onClick={() => setActiveImg(i)} className={`relative h-16 w-20 overflow-hidden rounded-xl ring-2 ${i === activeImg ? "ring-emerald-700" : "ring-transparent"}`}>
                    <Image src={src} alt="" fill unoptimized className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-3xl font-extrabold tracking-tight text-emerald-800 dark:text-emerald-300">{formatBDT(listing.price)}</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{listing.title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-stone-500">
              <span className="rounded-full bg-stone-100 px-2.5 py-1 font-semibold dark:bg-stone-800">{listing.category || listing.categoryName}</span>
              {listing.location && <span className="inline-flex items-center gap-1"><MapPin size={14} /> {listing.location}</span>}
              <span className="inline-flex items-center gap-1"><Eye size={14} /> {listing.views || 0} views</span>
              {avgRating && <span className="inline-flex items-center gap-1"><Star size={14} className="text-amber-500" fill="currentColor" /> {avgRating} ({reviews?.length})</span>}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
              {listing.sellerImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={listing.sellerImage} alt="" className="size-11 rounded-full object-cover" />
              ) : (
                <span className="flex size-11 items-center justify-center rounded-full bg-emerald-800 font-bold text-white"><Store size={18} /></span>
              )}
              <div>
                <p className="font-bold">{listing.sellerName || "Verified seller"}</p>
                <p className="flex items-center gap-1 text-xs text-stone-500"><ShieldCheck size={13} className="text-emerald-600" /> Approved seller on BikriKori</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {!isOwn && ["approved", "active"].includes(listing.status) && (
                <>
                  <button type="button" onClick={() => (session?.user ? setShowBuy((v) => !v) : router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/listings/${id}`)}`))} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3.5 font-bold text-white transition hover:bg-emerald-700">
                    <CreditCard size={18} /> Buy now — {formatBDT(listing.price)}
                  </button>
                  {showBuy && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-stone-700 dark:bg-stone-900">
                      <label className="mb-1.5 block text-sm font-semibold">Delivery address</label>
                      <textarea value={shipping} onChange={(e) => setShipping(e.target.value)} rows={2} placeholder="House/road, area, city — and a phone number" className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-stone-700 dark:bg-stone-900" />
                      <button type="button" disabled={busy} onClick={buyNow} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 font-bold text-stone-900 transition hover:bg-amber-300 disabled:opacity-60">
                        {busy ? <Loader2 size={17} className="animate-spin" /> : <CreditCard size={17} />} Continue to secure payment
                      </button>
                      <p className="mt-2 text-center text-xs text-stone-500">You&apos;ll pay via Stripe&apos;s secure checkout. The price is taken from this listing — never typed in.</p>
                    </div>
                  )}
                </>
              )}
              {listing.status === "sold" && <p className="rounded-xl bg-stone-100 px-4 py-3 text-center font-bold dark:bg-stone-800">This item has been sold</p>}
              <button type="button" onClick={toggleWish} className={`flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-3 font-bold transition ${wish ? "border-red-200 bg-red-50 text-red-600 dark:bg-red-950/30" : "border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800"}`}>
                <Heart size={17} fill={wish ? "currentColor" : "none"} /> {wish ? "Saved to wishlist" : "Add to wishlist"}
              </button>
            </div>

            <div className="mt-6">
              <h2 className="font-bold">Description</h2>
              <p className="mt-2 whitespace-pre-line leading-7 text-stone-600 dark:text-stone-300">{listing.description}</p>
            </div>
          </div>
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-extrabold">Reviews for this item</h2>
          {reviews?.length ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <article key={r._id} className="rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
                  <p className="flex items-center gap-1 text-amber-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</p>
                  <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">{r.comment || "—"}</p>
                  <p className="mt-2 text-xs text-stone-400">{r.reviewerName} · {new Date(r.createdAt).toLocaleDateString()}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-stone-500">No reviews yet — reviews appear after a buyer receives their order.</p>
          )}
        </section>
      </section>
      <Footer />
    </div>
  );
}
