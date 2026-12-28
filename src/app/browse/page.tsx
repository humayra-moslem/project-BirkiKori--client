"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import Footer from "@/components/homepage/Footer";
import { ListingCard, ListingCardSkeleton } from "@/components/marketplace/ListingCard";
import { apiGet } from "@/lib/api";
import { CONDITIONS, conditionLabel, type Category, type Listing, type Paged } from "@/types/market";
import { conditionLabel as _cl } from "@/types/market";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
];

function BrowseInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState(params.get("search") || "");
  const [categoryId, setCategoryId] = useState(params.get("categoryId") || "");
  const [condition, setCondition] = useState(params.get("condition") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") || "");
  const [sort, setSort] = useState(params.get("sort") || "newest");
  const [page, setPage] = useState(Number(params.get("page") || 1));
  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const firstSync = useRef(true);

  useEffect(() => { apiGet<Category[]>("/api/categories").then(setCategories).catch(() => {}); }, []);

  // Sync filters to URL (debounced) so searches are shareable / refresh-safe.
  useEffect(() => {
    if (firstSync.current) { firstSync.current = false; return; }
    const t = setTimeout(() => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (categoryId) qs.set("categoryId", categoryId);
      if (condition) qs.set("condition", condition);
      if (location.trim()) qs.set("location", location.trim());
      if (minPrice) qs.set("minPrice", minPrice);
      if (maxPrice) qs.set("maxPrice", maxPrice);
      if (sort !== "newest") qs.set("sort", sort);
      if (page > 1) qs.set("page", String(page));
      router.replace(qs.toString() ? `/browse?${qs}` : "/browse", { scroll: false });
    }, 350);
    return () => clearTimeout(t);
  }, [search, categoryId, condition, location, minPrice, maxPrice, sort, page, router]);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (search.trim()) qs.set("search", search.trim());
    if (categoryId) qs.set("categoryId", categoryId);
    if (condition) qs.set("condition", condition);
    if (location.trim()) qs.set("location", location.trim());
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    try {
      setData(await apiGet<Paged<Listing>>(`/api/listings?${qs}`));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load listings");
      setData(null);
    } finally { setLoading(false); }
  }, [page, sort, search, categoryId, condition, location, minPrice, maxPrice]);

  useEffect(() => { load(); }, [load]);

  const resetPage = (fn: () => void) => () => { fn(); setPage(1); };
  const inputCls = "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";
  const listings = data?.listings || data?.items || [];

  return (
    <div>
      <section className="bg-[#073B36] py-12 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight">Browse listings</h1>
          <p className="mt-2 max-w-xl text-stone-300">Approved, available products from verified sellers across Bangladesh. Search, filter and sort — results are loaded from the server.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <label className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input className={`${inputCls} pl-9`} value={search} onChange={(e) => resetPage(() => setSearch(e.target.value))()} placeholder="Search title or description…" />
            </label>
            <select className={inputCls} value={categoryId} onChange={(e) => resetPage(() => setCategoryId(e.target.value))()}>
              <option value="">All categories</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select className={inputCls} value={condition} onChange={(e) => resetPage(() => setCondition(e.target.value))()}>
              <option value="">Any condition</option>
              {CONDITIONS.map((c) => <option key={c} value={c}>{_cl(c)}</option>)}
            </select>
            <input className={inputCls} value={location} onChange={(e) => resetPage(() => setLocation(e.target.value))()} placeholder="Location (e.g. Dhaka)" />
            <input className={inputCls} type="number" min="0" value={minPrice} onChange={(e) => resetPage(() => setMinPrice(e.target.value))()} placeholder="Min price ৳" />
            <input className={inputCls} type="number" min="0" value={maxPrice} onChange={(e) => resetPage(() => setMaxPrice(e.target.value))()} placeholder="Max price ৳" />
            <label className="relative md:col-span-2 lg:col-span-1">
              <SlidersHorizontal size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <select className={`${inputCls} pl-9`} value={sort} onChange={(e) => resetPage(() => setSort(e.target.value))()}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => { setSearch(""); setCategoryId(""); setCondition(""); setLocation(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); setPage(1); }} className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800">
              Clear filters
            </button>
          </div>
        </div>

        <p className="mt-6 text-sm text-stone-500">
          {loading ? "Loading…" : data ? `${data.total} result${data.total === 1 ? "" : "s"} · page ${data.page} of ${data.totalPages}` : ""}
        </p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-950/40">{error}</p>}

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)
            : listings.map((l) => <ListingCard key={l._id} listing={l} />)}
        </div>
        {!loading && listings.length === 0 && !error && (
          <div className="mt-6 rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center">
            <p className="text-lg font-bold">Nothing matches those filters</p>
            <p className="mt-1 text-sm text-stone-500">Try a different search term, widen the price range, or clear filters.</p>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))} className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold disabled:opacity-40 dark:border-stone-700">
              <ChevronLeft size={16} /> Prev
            </button>
            {Array.from({ length: data.totalPages }).map((_, i) => i + 1).filter((p) => Math.abs(p - page) <= 2 || p === 1 || p === data.totalPages).map((p) => (
              <button key={p} type="button" onClick={() => setPage(p)} className={`min-w-10 rounded-xl px-3 py-2.5 text-sm font-bold ${p === page ? "bg-emerald-800 text-white" : "border border-stone-300 dark:border-stone-700"}`}>{p}</button>
            ))}
            <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => Math.min(p + 1, data.totalPages))} className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm font-semibold disabled:opacity-40 dark:border-stone-700">
              Next <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </section>
      <Footer />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-16 text-stone-400">Loading listings…</div>}>
      <BrowseInner />
    </Suspense>
  );
}
