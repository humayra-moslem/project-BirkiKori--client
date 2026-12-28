import Link from "next/link";
import Image from "next/image";
import { MapPin, Store } from "lucide-react";
import type { Listing } from "@/types/market";
import { conditionLabel } from "@/types/market";
import { formatBDT } from "@/lib/roles";

export function ListingCard({ listing }: { listing: Listing }) {
  const img = listing.image || listing.images?.[0] || "";
  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-emerald-700 dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-800">
        {img ? (
          <Image src={img} alt={listing.title} fill unoptimized sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">No photo</div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-[#073B36]/90 px-2.5 py-1 text-[11px] font-semibold text-white">{conditionLabel(listing.condition)}</span>
        {listing.isFeatured && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-stone-900">Featured</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xl font-extrabold tracking-tight text-emerald-800 dark:text-emerald-300">{formatBDT(listing.price)}</p>
        <h3 className="mt-1 line-clamp-1 font-bold text-stone-900 group-hover:text-emerald-800 dark:text-white">{listing.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{listing.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-xs text-stone-400">
          <span className="rounded-full bg-stone-100 px-2 py-0.5 font-semibold dark:bg-stone-800">{listing.category || listing.categoryName || "General"}</span>
          {listing.location && <span className="inline-flex items-center gap-1"><MapPin size={12} /> {listing.location}</span>}
          <span className="inline-flex items-center gap-1"><Store size={12} /> {listing.sellerName || "Seller"}</span>
        </div>
        <span className="mt-3 inline-flex w-fit rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white group-hover:bg-emerald-700">View details</span>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="aspect-[4/3] animate-pulse bg-stone-200 dark:bg-stone-800" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-1/3 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
        <div className="h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
      </div>
    </div>
  );
}
