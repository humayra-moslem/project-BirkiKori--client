"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Clock3, FileText, Loader2, Store, XCircle } from "lucide-react";
import Swal from "sweetalert2";
import Footer from "@/components/homepage/Footer";
import { apiGet, apiPost, uploadImage, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { btnPrimary, inputCls, cardCls, ErrorBanner } from "@/components/dashboard/ui";
import type { SellerApplication } from "@/types/market";

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidUrl, setNidUrl] = useState("");
  const [nidText, setNidText] = useState("");
  const [apps, setApps] = useState<SellerApplication[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const load = () => apiGet<SellerApplication[]>("/api/seller-applications/mine").then(setApps).catch(() => {});
  useEffect(() => { if (session?.user) load(); }, [session]);

  const user = session?.user as { role?: string; sellerStatus?: string } | undefined;
  const latest = apps[0];

  const handleNidFile = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try { setNidUrl(await uploadImage(file)); }
    catch (e) { Swal.fire({ icon: "error", title: "Upload failed", text: e instanceof Error ? e.message : "You can paste a document link instead.", confirmButtonColor: "#065f46" }); }
    finally { setUploading(false); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    const nidOrDocument = nidUrl || nidText.trim();
    if (!nidOrDocument) { setBusy(false); return setError("Please upload your NID/document photo or paste a document link."); }
    try {
      await apiPost("/api/seller-applications", { businessName, businessDescription, nidOrDocument });
      await Swal.fire({ icon: "success", title: "Application submitted", text: "Our admin team will review it. You'll get a notification here and in your dashboard.", confirmButtonColor: "#065f46" });
      load();
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit application");
    } finally { setBusy(false); }
  };

  return (
    <div>
      <section className="bg-[#073B36] py-14 text-white">
        <div className="mx-auto max-w-4xl px-5">
          <h1 className="flex items-center gap-3 text-4xl font-extrabold tracking-tight"><Store size={34} className="text-amber-400" /> Become a seller</h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-stone-300">
            Register as a seller, submit your business details and NID, and once an admin approves
            your application you can list products on BikriKori. Buyers with an approved account
            can also apply anytime.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-5 py-10">
        {error && <div className="mb-5"><ErrorBanner message={error} /></div>}

        {isPending ? <p className="text-stone-400">Checking your account…</p>
          : !session?.user ? (
            <div className={`${cardCls} text-center`}>
              <p className="text-lg font-bold">You need an account first</p>
              <p className="mt-1 text-sm text-stone-500">Create a free account — choose “I want to sell” during registration, or apply from your buyer dashboard later.</p>
              <div className="mt-5 flex justify-center gap-3">
                <Link href="/register" className={btnPrimary}>Create account</Link>
                <Link href="/sign-in?callbackUrl=%2Fbecome-seller" className="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-semibold dark:border-stone-700">Sign in</Link>
              </div>
            </div>
          )
          : user?.sellerStatus === "approved" && user?.role === "seller" ? (
            <div className={`${cardCls} flex flex-wrap items-center justify-between gap-4`}>
              <p className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300"><BadgeCheck /> You&apos;re an approved seller!</p>
              <Link href="/dashboard/seller/listings/create" className={btnPrimary}>Create your first listing</Link>
            </div>
          )
          : latest?.status === "pending" ? (
            <div className={`${cardCls} space-y-2`}>
              <p className="flex items-center gap-2 font-bold text-amber-600"><Clock3 /> Application under review</p>
              <p className="text-sm text-stone-500">“{latest.businessName}” — submitted {new Date(latest.createdAt).toLocaleDateString()}. We&apos;ll notify you here once an admin decides.</p>
            </div>
          )
          : (
            <>
              {latest?.status === "rejected" && (
                <div className="mb-5 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-950/40">
                  <XCircle size={17} className="mt-0.5 shrink-0" /> Your previous application for “{latest.businessName}” was rejected. You can submit a new one below.
                </div>
              )}
              <form onSubmit={submit} className={`${cardCls} space-y-4`}>
                <h2 className="text-lg font-extrabold">Seller application</h2>
                <div><label className="mb-1.5 block text-sm font-semibold">Business name</label><input className={inputCls} value={businessName} onChange={(e) => setBusinessName(e.target.value)} required placeholder="e.g. Rahman Electronics" /></div>
                <div><label className="mb-1.5 block text-sm font-semibold">Business description</label><textarea className={inputCls} rows={4} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} required placeholder="What do you sell? Where are you based?" /></div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">NID / document</label>
                  {nidUrl ? (
                    <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700"><FileText size={16} /> Document uploaded ✓
                      <button type="button" onClick={() => setNidUrl("")} className="text-xs underline">Change</button></p>
                  ) : (
                    <div className="space-y-2">
                      <input type="file" accept="image/*" onChange={(e) => handleNidFile(e.target.files?.[0])} className="block w-full text-sm" />
                      {uploading && <p className="flex items-center gap-2 text-sm text-stone-400"><Loader2 size={15} className="animate-spin" /> Uploading…</p>}
                      <input className={inputCls} value={nidText} onChange={(e) => setNidText(e.target.value)} placeholder="…or paste a secure document link" />
                    </div>
                  )}
                </div>
                <button type="submit" disabled={busy || uploading} className={btnPrimary}>
                  {busy ? <Loader2 size={16} className="animate-spin" /> : null} Submit application
                </button>
              </form>
            </>
          )}
      </section>
      <Footer />
    </div>
  );
}
