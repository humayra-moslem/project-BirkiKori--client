"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Footer from "@/components/homepage/Footer";
import { apiGet } from "@/lib/api";
import type { Category } from "@/types/market";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { apiGet<Category[]>("/api/categories").then(setCategories).catch(() => {}).finally(() => setLoading(false)); }, []);

  return (
    <div>
      <section className="bg-[#073B36] py-12 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight">Categories</h1>
          <p className="mt-2 text-stone-300">Everything being re-homed on BikriKori right now.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)
            : categories.map((cat) => (
              <Link key={cat._id} href={`/browse?categoryId=${cat._id}`} className="group overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800">
                <div className="relative h-36 bg-stone-100">
                  {cat.image && <Image src={cat.image} alt={cat.name} fill unoptimized className="object-cover transition duration-300 group-hover:scale-105" />}
                </div>
                <div className="p-4">
                  <p className="flex items-center justify-between font-bold group-hover:text-emerald-800 dark:group-hover:text-emerald-300">
                    {cat.name} <ArrowRight size={16} />
                  </p>
                  <p className="mt-1 text-sm text-stone-500">{cat.description}</p>
                  <p className="mt-2 text-xs font-semibold text-stone-400">{cat.listingCount ?? 0} active listing{(cat.listingCount ?? 0) === 1 ? "" : "s"}</p>
                </div>
              </Link>
            ))}
        </div>
        {!loading && categories.length === 0 && <p className="py-10 text-center text-stone-500">No categories yet — check back soon.</p>}
      </section>
      <Footer />
    </div>
  );
}
