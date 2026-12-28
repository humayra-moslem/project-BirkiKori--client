"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import Footer from "@/components/homepage/Footer";
import { inputCls, btnPrimary } from "@/components/dashboard/ui";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div>
      <section className="bg-[#073B36] py-14 text-white">
        <div className="mx-auto max-w-4xl px-5">
          <h1 className="text-4xl font-extrabold tracking-tight">Contact us</h1>
          <p className="mt-3 text-stone-300">We usually reply within one working day.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-5 lg:px-8">
        <div className="space-y-4 lg:col-span-2">
          {[
            { icon: MapPin, label: "Office", value: "Dhaka, Bangladesh" },
            { icon: Phone, label: "Phone", value: "+880 1XXX-XXXXXX (Sat–Thu, 9am–6pm)" },
            { icon: Mail, label: "Email", value: "support@bikrikori.com" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-3 rounded-2xl border border-stone-200 p-4 dark:border-stone-800">
              <Icon size={20} className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-300" />
              <div><p className="text-xs font-bold uppercase tracking-wide text-stone-400">{label}</p><p className="font-semibold">{value}</p></div>
            </div>
          ))}
          <p className="text-sm leading-6 text-stone-500">
            Tip: for order problems, include your order ID from{" "}
            <strong>My Orders</strong> in your message so we can help faster.
          </p>
        </div>
        <div className="lg:col-span-3">
          {sent ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
              <CheckCircle2 size={40} className="mx-auto text-emerald-600" />
              <h2 className="mt-3 text-xl font-extrabold">Message received</h2>
              <p className="mt-1 text-sm text-stone-500">Thanks for reaching out — we&apos;ll get back to you shortly.</p>
              <button type="button" onClick={() => setSent(false)} className="mt-5 text-sm font-bold text-emerald-800 underline">Send another message</button>
            </div>
          ) : (
            <form
              className="space-y-4 rounded-2xl border border-stone-200 p-5 dark:border-stone-800"
              onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1.5 block text-sm font-semibold">Your name</label><input required className={inputCls} placeholder="Name" /></div>
                <div><label className="mb-1.5 block text-sm font-semibold">Email</label><input required type="email" className={inputCls} placeholder="you@example.com" /></div>
              </div>
              <div><label className="mb-1.5 block text-sm font-semibold">Subject</label><input required className={inputCls} placeholder="Order help, seller question…" /></div>
              <div><label className="mb-1.5 block text-sm font-semibold">Message</label><textarea required rows={5} className={inputCls} placeholder="How can we help?" /></div>
              <button type="submit" className={btnPrimary}><Send size={16} /> Send message</button>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
