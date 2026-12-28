"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, uploadImage } from "@/lib/api";
import { btnPrimary, inputCls, cardCls } from "@/components/dashboard/ui";
import { CONDITIONS, type ListingFormValues } from "@/components/dashboard/listing-types";
import type { Category } from "@/types/market";

export type { ListingFormValues };

export function ListingForm({ initial, submitLabel, onSubmit }: {
  initial?: Partial<ListingFormValues>;
  submitLabel: string;
  onSubmit: (v: ListingFormValues) => Promise<void>;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [values, setValues] = useState<ListingFormValues>({
    title: initial?.title || "", description: initial?.description || "",
    categoryId: initial?.categoryId || "", condition: initial?.condition || "used",
    price: initial?.price || "", location: initial?.location || "",
    images: initial?.images || [],
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { apiGet<Category[]>("/api/categories").then(setCategories).catch(() => {}); }, []);

  const set = (k: keyof ListingFormValues, v: string | string[]) => setValues((p) => ({ ...p, [k]: v }));

  const handleFiles = async (files?: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadImage(f));
      setValues((p) => ({ ...p, images: [...p.images, ...urls].slice(0, 6) }));
    } catch (e) {
      await Swal.fire({ icon: "error", title: "Image upload failed", text: e instanceof Error ? e.message : "Try again", confirmButtonColor: "#065f46" });
    } finally { setUploading(false); }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.title.trim() || !values.description.trim()) return Swal.fire({ icon: "error", title: "Title and description are required", confirmButtonColor: "#065f46" });
    if (!values.categoryId) return Swal.fire({ icon: "error", title: "Please choose a category", confirmButtonColor: "#065f46" });
    const price = Number(values.price);
    if (!price || price <= 0) return Swal.fire({ icon: "error", title: "Enter a valid price", confirmButtonColor: "#065f46" });
    setBusy(true);
    try { await onSubmit(values); }
    catch (err) { await Swal.fire({ icon: "error", title: "Could not save listing", text: err instanceof Error ? err.message : "Try again", confirmButtonColor: "#065f46" }); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className={`${cardCls} space-y-4`}>
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Title</label>
        <input className={inputCls} value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. iPhone 13 — 128GB, battery 89%" required />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Description</label>
        <textarea className={inputCls} rows={4} value={values.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe the item, its age, any faults, what's included…" required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Category</label>
          <select className={inputCls} value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)} required>
            <option value="">Choose a category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Condition</label>
          <select className={inputCls} value={values.condition} onChange={(e) => set("condition", e.target.value)}>
            {CONDITIONS.map((c) => <option key={c} value={c}>{c === "like-new" ? "Like new" : c}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Price (৳ BDT)</label>
          <input className={inputCls} type="number" min="1" step="any" value={values.price} onChange={(e) => set("price", e.target.value)} placeholder="15000" required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold">Location</label>
          <input className={inputCls} value={values.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Mirpur, Dhaka" />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-semibold">Photos</label>
        <div className="flex flex-wrap gap-2">
          {values.images.map((url, i) => (
            <span key={i} className="relative h-20 w-20 overflow-hidden rounded-xl border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button type="button" aria-label="Remove photo" onClick={() => set("images", values.images.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X size={12} /></button>
            </span>
          ))}
          <button type="button" onClick={() => fileRef.current?.click()} className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-stone-300 text-xs font-semibold text-stone-500 hover:border-emerald-600 hover:text-emerald-700">
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />} Add photo
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
        </div>
        <p className="mt-1 text-xs text-stone-400">Listings with clear photos sell faster. First photo is the cover.</p>
      </div>
      <button type="submit" disabled={busy || uploading} className={btnPrimary}>
        {busy && <Loader2 size={16} className="animate-spin" />} {submitLabel}
      </button>
    </form>
  );
}
