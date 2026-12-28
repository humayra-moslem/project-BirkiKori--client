import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import Footer from "@/components/homepage/Footer";

export default function UnauthorizedPage() {
  return (
    <div>
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <ShieldAlert size={48} className="mx-auto text-red-500" />
        <h1 className="mt-4 text-2xl font-extrabold">Access restricted</h1>
        <p className="mt-2 text-stone-500">
          This area is limited by role — for example, seller tools unlock after admin approval,
          and admin pages are for administrators only.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard" className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Go to my dashboard</Link>
          <Link href="/sign-in" className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-bold dark:border-stone-700">Sign in</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}
