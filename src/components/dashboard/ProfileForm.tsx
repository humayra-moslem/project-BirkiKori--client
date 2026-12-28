"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPatch, uploadImage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/roles";
import { ErrorBanner, btnPrimary, cardCls, inputCls } from "@/components/dashboard/ui";
import type { AppUser } from "@/types/market";

export function ProfileForm({ sellerMode = false }: { sellerMode?: boolean }) {
  const { refetch } = useSession();
  const [me, setMe] = useState<AppUser | null>(null);
  const [name, setName] = useState(""); const [imageUrl, setImageUrl] = useState("");
  const [phone, setPhone] = useState(""); const [address, setAddress] = useState("");
  const [businessName, setBusinessName] = useState(""); const [businessDescription, setBusinessDescription] = useState("");
  const [uploading, setUploading] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiGet<AppUser>("/api/me").then((u) => {
      setMe(u); setName(u.name || ""); setImageUrl(u.image || ""); setPhone(u.phone || ""); setAddress(u.address || "");
      setBusinessName(u.businessName || ""); setBusinessDescription(u.businessDescription || "");
    }).catch((e) => setError(e instanceof Error ? e.message : "Failed to load profile"));
  }, []);

  const handleImage = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try { setImageUrl(await uploadImage(file)); } catch (e) { setError(e instanceof Error ? e.message : "Image upload failed"); }
    finally { setUploading(false); }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const body: Record<string, string> = { name, image: imageUrl, phone, address };
      if (sellerMode || normalizeRole(me?.role) === "seller") { body.businessName = businessName; body.businessDescription = businessDescription; }
      const updated = await apiPatch<AppUser>("/api/me", body);
      setMe(updated); await refetch();
      await Swal.fire({ icon: "success", title: "Profile updated", confirmButtonColor: "#065f46" });
    } catch (err) { setError(err instanceof Error ? err.message : "Failed to update profile"); }
    finally { setSaving(false); }
  };

  if (!me) return <p className="text-stone-400">{error || "Loading profile…"}</p>;
  const isSeller = sellerMode || normalizeRole(me.role) === "seller";

  return (
    <div className="space-y-5">
      {error && <ErrorBanner message={error} />}
      <form onSubmit={save} className={`${cardCls} space-y-4`}>
        <div className="flex items-center gap-4">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="" className="size-16 rounded-full object-cover" />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-emerald-800 text-xl font-bold text-white">{(name || "U").charAt(0).toUpperCase()}</span>
          )}
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold">
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} Change photo
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => handleImage(e.target.files?.[0])} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="mb-1.5 block text-sm font-semibold">Full name</label><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div><label className="mb-1.5 block text-sm font-semibold">Email</label><input className={inputCls} value={me.email} disabled /></div>
          <div><label className="mb-1.5 block text-sm font-semibold">Phone</label><input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" /></div>
          <div><label className="mb-1.5 block text-sm font-semibold">Address</label><input className={inputCls} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Area, City" /></div>
        </div>
        {isSeller && (
          <div className="space-y-4 rounded-xl bg-stone-50 p-4 dark:bg-stone-800/50">
            <p className="font-bold">Seller business</p>
            <div><label className="mb-1.5 block text-sm font-semibold">Business name</label><input className={inputCls} value={businessName} onChange={(e) => setBusinessName(e.target.value)} /></div>
            <div><label className="mb-1.5 block text-sm font-semibold">Business description</label><textarea className={inputCls} rows={3} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} /></div>
          </div>
        )}
        <button type="submit" disabled={saving || uploading} className={btnPrimary}>{saving && <Loader2 size={16} className="animate-spin" />} Save changes</button>
      </form>
    </div>
  );
}
