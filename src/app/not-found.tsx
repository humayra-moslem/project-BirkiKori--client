import Link from "next/link";
import Footer from "@/components/homepage/Footer";

export default function NotFound() {
  return (
    <div>
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="text-7xl font-extrabold text-emerald-800 dark:text-emerald-300">404</p>
        <h1 className="mt-3 text-2xl font-extrabold">This page has been sold…</h1>
        <p className="mt-2 text-stone-500">The page (or listing) you&apos;re looking for doesn&apos;t exist or was removed.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Go home</Link>
          <Link href="/browse" className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-bold dark:border-stone-700">Browse listings</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
