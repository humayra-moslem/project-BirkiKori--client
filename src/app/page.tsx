"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, CreditCard, MessageSquareQuote, Search, ShieldCheck, Sparkles, Star } from "lucide-react";
import Footer from "@/components/homepage/Footer";
import { ListingCard, ListingCardSkeleton } from "@/components/marketplace/ListingCard";
import { apiGet } from "@/lib/api";
import type { Category, Listing } from "@/types/market";

const STEPS = [
  { title: "Create your account", text: "Sign up as a buyer in seconds, or register to sell and get admin approval." },
  { title: "Browse or list a product", text: "Search thousands of moderated listings, or post yours with photos and a fair price." },
  { title: "Pay securely", text: "Checkout with Stripe. Our server verifies every payment before the seller is notified." },
  { title: "Receive & review", text: "Meet the seller, check the item, mark it delivered and leave a review." },
];

const WHY = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Sellers apply with business details and NID — an admin approves every one before they can list." },
  { icon: ShieldCheck, title: "Moderated listings", text: "Nothing goes public until our team approves it. No scams, no junk posts." },
  { icon: CreditCard, title: "Secure payments", text: "Stripe checkout with server-side verification. Your money is only marked paid when Stripe confirms it." },
  { icon: MessageSquareQuote, title: "Community reviews", text: "Buyers rate sellers after delivery, so good sellers stand out." },
  { icon: Sparkles, title: "AI shopping assistant", text: "Describe what you need — “used iPhone under 30,000 in Dhaka” — and get matching real listings." },
];

export default function Home() {
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    Promise.allSettled([
      apiGet<{ listings: Listing[] }>("/api/listings?featured=true&limit=6&sort=popular"),
      apiGet<Category[]>("/api/categories"),
    ]).then(([f, c]) => {
      if (f.status === "fulfilled") setFeatured(f.value.listings || []);
      if (c.status === "fulfilled") setCategories(c.value || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#073B36] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              বিক্রি করি। কিনি করি।<br />
              <span className="text-amber-400">Pre-loved, re-homed.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-stone-300">
              Bangladesh&apos;s community marketplace. Buy quality used electronics, furniture,
              vehicles and more from verified local sellers — or sell what you no longer need.
            </p>
            <form action="/browse" method="get" className="mt-7 flex max-w-lg items-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg">
              <Search size={18} className="ml-2 shrink-0 text-stone-400" />
              <input name="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search iPhone, sofa, bicycle…" className="w-full bg-transparent px-2 py-2 text-stone-900 outline-none placeholder:text-stone-400" />
              <button type="submit" className="shrink-0 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700">Search</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/browse" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 font-bold text-stone-900 transition hover:bg-amber-300">
                Explore listings <ArrowRight size={17} />
              </Link>
              <Link href="/become-seller" className="inline-flex items-center gap-2 rounded-xl border-2 border-white/30 px-5 py-3 font-bold text-white transition hover:border-amber-400 hover:text-amber-300">
                Start selling
              </Link>
            </div>
            <dl className="mt-10 flex gap-8 text-sm">
              <div><dt className="text-2xl font-extrabold text-amber-400">{loading ? "…" : categories.reduce((a, c) => a + (c.listingCount || 0), 0) || featured.length}</dt><dd className="text-stone-300">live listings</dd></div>
              <div><dt className="text-2xl font-extrabold text-amber-400">{categories.length || 6}</dt><dd className="text-stone-300">categories</dd></div>
              <div><dt className="text-2xl font-extrabold text-amber-400">100%</dt><dd className="text-stone-300">payment-verified</dd></div>
            </dl>
          </div>
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-3xl lg:block">
            <Image src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80" alt="Person paying at a small Bangladeshi market shop" fill unoptimized className="object-cover" />
            <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-3 text-stone-900 shadow-lg">
              <p className="flex items-center gap-1 text-amber-500">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</p>
              <p className="mt-1 max-w-56 text-sm font-semibold leading-snug">“Sold my old sofa in two days. Payment confirmed before pickup.”</p>
              <p className="text-xs text-stone-500">— Nusrat, Uttara</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Popular categories</h2>
            <p className="mt-1 text-stone-500">Live from the marketplace.</p>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">All categories <ArrowRight size={15} /></Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {loading ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)
            : categories.map((cat) => (
              <Link key={cat._id} href={`/browse?categoryId=${cat._id}`} className="group overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800">
                <div className="relative h-28 bg-stone-100 sm:h-32">
                  {cat.image && <Image src={cat.image} alt={cat.name} fill unoptimized className="object-cover transition duration-300 group-hover:scale-105" />}
                </div>
                <div className="p-4">
                  <p className="font-bold group-hover:text-emerald-800 dark:group-hover:text-emerald-300">{cat.name}</p>
                  <p className="text-sm text-stone-500">{cat.listingCount ?? 0} listing{(cat.listingCount ?? 0) === 1 ? "" : "s"}</p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-stone-50 py-16 dark:bg-stone-900/50">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight">Featured listings</h2>
              <p className="mt-1 text-stone-500">Hand-picked by our moderators from approved sellers.</p>
            </div>
            <Link href="/browse" className="inline-flex items-center gap-1 text-sm font-bold text-emerald-800 hover:text-emerald-600 dark:text-emerald-300">Browse all <ArrowRight size={15} /></Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)
              : featured.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
          {!loading && featured.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center">
              <p className="text-lg font-bold">No featured listings yet</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">Sellers are joining daily — be the first to list something great, or apply to become one.</p>
              <Link href="/become-seller" className="mt-5 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Become a seller</Link>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <h2 className="text-3xl font-extrabold tracking-tight">How BikriKori works</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-stone-200 p-5 dark:border-stone-800">
              <span className="text-sm font-extrabold text-amber-500">Step {i + 1}</span>
              <p className="mt-2 font-bold">{s.title}</p>
              <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Why */}
      <section className="bg-[#073B36] py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight">Why choose BikriKori?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white/8 p-5 ring-1 ring-white/15">
                <Icon size={24} className="text-amber-400" />
                <p className="mt-3 font-bold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-stone-300">{text}</p>
              </div>
            ))}
            <div className="rounded-2xl bg-amber-400 p-5 text-stone-900">
              <p className="text-xl font-extrabold leading-snug">Have something to sell?</p>
              <p className="mt-1 text-sm leading-6 text-stone-800">Apply once, get approved, and reach buyers across Bangladesh.</p>
              <Link href="/become-seller" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-stone-800">
                Start selling <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
