"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";

function FacebookLogo({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z" />
    </svg>
  );
}

function InstagramLogo({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedinLogo({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}
import { Logo } from "@/components/homepage/navbar";

function XLogo({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <footer className="border-t border-stone-200 bg-[#073B36] text-stone-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="[&_span]:text-white">
            <Logo />
          </div>
          <p className="mt-4 text-sm leading-6 text-stone-300">
            BikriKori.com — Bangladesh&apos;s community marketplace to buy and
            sell pre-loved finds. Every listing is moderated, every payment
            verified.
          </p>
          <div className="mt-4 flex gap-2">
            {[
              { label: "Facebook", icon: <FacebookLogo size={16} /> },
              { label: "X", icon: <XLogo size={14} /> },
              { label: "Instagram", icon: <InstagramLogo size={16} /> },
              { label: "LinkedIn", icon: <LinkedinLogo size={15} /> },
            ].map((s) => (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                onClick={(e) => e.preventDefault()}
                className="flex size-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-amber-400 hover:text-stone-900"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-bold text-white">Quick links</p>
          <div className="flex flex-col gap-2">
            <Link href="/browse" className="hover:text-amber-300">
              Browse Listings
            </Link>
            <Link href="/categories" className="hover:text-amber-300">
              Categories
            </Link>
            <Link href="/about" className="hover:text-amber-300">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-amber-300">
              Contact
            </Link>
            <Link href="/become-seller" className="hover:text-amber-300">
              Become a Seller
            </Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-bold text-white">Get in touch</p>
          <div className="flex flex-col gap-2.5 text-stone-300">
            <span className="flex items-center gap-2">
              <MapPin size={15} /> Dhaka, Bangladesh
            </span>
            <span className="flex items-center gap-2">
              <Phone size={15} /> +880 1XXX-XXXXXX
            </span>
            <span className="flex items-center gap-2">
              <Mail size={15} /> support@bikrikori.com
            </span>
            <p className="mt-2 text-xs leading-5 text-stone-400">
              By using BikriKori you agree to our community{" "}
              <Link href="/about" className="underline hover:text-amber-300">
                Terms
              </Link>{" "}
              — trades are between members; payments are processed securely via
              Stripe.
            </p>
          </div>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-bold text-white">Newsletter</p>
          <p className="text-stone-300">
            Fresh drops and price-cut alerts, once a week.
          </p>
          {done ? (
            <p className="mt-3 rounded-xl bg-white/10 px-3 py-2.5 font-semibold text-emerald-300">
              Subscribed — welcome aboard!
            </p>
          ) : (
            <form
              className="mt-3 flex overflow-hidden rounded-xl bg-white/10 focus-within:ring-2 focus-within:ring-amber-400"
              onSubmit={(e) => {
                e.preventDefault();
                if (email.includes("@")) setDone(true);
              }}
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="w-full bg-transparent px-3 py-2.5 text-white placeholder:text-stone-400 outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="bg-amber-400 px-3 text-stone-900 transition hover:bg-amber-300"
              >
                <Send size={16} />
              </button>
            </form>
          )}
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} BikriKori.com — বিক্রি করি, কিনি করি। All
        rights reserved.
      </p>
    </footer>
  );
}
