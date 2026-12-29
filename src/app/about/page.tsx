import Link from "next/link";
import { BadgeCheck, CreditCard, Recycle, ShieldCheck } from "lucide-react";
import Footer from "@/components/homepage/Footer";


export default function AboutPage() {
  return (
    <div>
      <section className="bg-[#073B36] py-14 text-white">
        <div className="mx-auto max-w-4xl px-5">
          <h1 className="text-4xl font-extrabold tracking-tight">About BikriKori.com</h1>
          <p className="mt-3 text-lg leading-relaxed text-stone-300">
            “বিক্রি করি” means “I sell”. BikriKori turns Bangladesh&apos;s wardrobes, shelves and
            storerooms into a trusted neighbourhood marketplace.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-4xl space-y-6 px-5 py-12 leading-8 text-stone-600 dark:text-stone-300">
        <p>
          Every day, perfectly good phones, furniture, textbooks and appliances sit unused in
          homes across the country — while students, newlyweds and young professionals hunt for
          affordable quality. BikriKori connects those two sides safely: sellers are verified
          with business details and national ID, listings are moderated before they go public,
          and payments run through Stripe with server-side verification.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: BadgeCheck, t: "Verified sellers", d: "Admin-approved seller accounts only. Rejected applicants stay buyers." },
            { icon: ShieldCheck, t: "Moderated listings", d: "Pending → approved by our team before anyone can buy." },
            { icon: CreditCard, t: "Verified payments", d: "We confirm payment directly with Stripe — never on a browser redirect alone." },
            { icon: Recycle, t: "Less waste", d: "Re-homing pre-loved goods keeps useful things in circulation, out of landfill." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-stone-200 p-5 dark:border-stone-800">
              <Icon size={22} className="text-emerald-700 dark:text-emerald-300" />
              <p className="mt-2 font-bold text-stone-900 dark:text-white">{t}</p>
              <p className="mt-1 text-sm leading-6">{d}</p>
            </div>
          ))}
        </div>
        <h2 className="pt-2 text-2xl font-extrabold text-stone-900 dark:text-white">Terms in brief</h2>
        <ul className="list-disc space-y-2 pl-5 text-[15px]">
          <li>Trades are between members. Inspect items before finalising pickup where possible.</li>
          <li>Listings must belong to the seller and be accurately described — misleading listings are removed.</li>
          <li>Reviews can only be left after a delivered order, one per order.</li>
          <li>Abusive reviews, banned accounts and fraudulent sellers are removed by administrators.</li>
        </ul>
        <p>
          Questions? <Link href="/contact" className="font-bold text-emerald-800 underline dark:text-emerald-300">Talk to us</Link> — or{" "}
          <Link href="/become-seller" className="font-bold text-emerald-800 underline dark:text-emerald-300">become a seller</Link> today.
        </p>
      </section>
      <Footer />
    </div>
  );
}
