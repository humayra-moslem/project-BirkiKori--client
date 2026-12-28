"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, Loader2, Lock, Mail, RefreshCw, Store, Tag, UserRound, X } from "lucide-react";
import Swal from "sweetalert2";
import { signUp } from "@/lib/auth-client";
import { uploadImage } from "@/lib/api";
import { getDashboardPath } from "@/lib/roles";

export default function RegisterPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<"buy" | "sell">("buy");
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState("");

  const requirements = [
    { label: "At least 6 characters", valid: password.length >= 6 },
    { label: "One uppercase letter (A–Z)", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a–z)", valid: /[a-z]/.test(password) },
  ];
  const passwordValid = requirements.every((r) => r.valid);

  const handleImage = async (file?: File) => {
    setImageError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) return setImageError("Please choose a JPG, PNG, WebP or GIF image.");
    if (file.size > 5 * 1024 * 1024) return setImageError("Image must be smaller than 5 MB.");
    setUploading(true);
    try { setImageUrl(await uploadImage(file)); }
    catch (e) { setImageError(e instanceof Error ? e.message : "Upload failed — you can continue without a photo."); setImageUrl(""); }
    finally { setUploading(false); }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!passwordValid) return Swal.fire({ icon: "error", title: "Password needs attention", text: "Please meet all three requirements.", confirmButtonColor: "#065f46" });
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const role = accountType === "sell" ? "seller" : "user";
    try {
      const result = await signUp.email({
        name: String(fd.get("name") || ""), email: String(fd.get("email") || ""), password,
        image: imageUrl || undefined,
        ...({ role } as Record<string, string>),
        callbackURL: "/dashboard",
      } as Parameters<typeof signUp.email>[0]);
      if (result.error) {
        await Swal.fire({ icon: "error", title: "Registration failed", text: result.error.message || "Something went wrong.", confirmButtonColor: "#065f46" });
        return;
      }
      await Swal.fire({
        icon: "success", title: "Welcome to BikriKori!",
        text: role === "seller"
          ? "Seller account created. Your application is pending — complete your seller application so an admin can approve you, then start listing."
          : "Buyer account created and active right away. Happy shopping!",
        confirmButtonColor: "#065f46",
      });
      router.push(getDashboardPath({ role }));
      router.refresh();
    } catch {
      await Swal.fire({ icon: "error", title: "Registration failed", text: "Something went wrong. Please try again.", confirmButtonColor: "#065f46" });
    } finally { setLoading(false); }
  };

  const inputCls = "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 pl-11 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-5 py-12 dark:bg-stone-950">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <Link href="/" className="mb-6 flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#073B36] text-amber-400"><Tag size={20} /></span>
          <span className="text-xl font-extrabold">Bikri<span className="text-emerald-700 dark:text-emerald-400">Kori</span>.com</span>
        </Link>
        <h1 className="text-2xl font-extrabold">Create your account</h1>
        <p className="mt-1 text-sm text-stone-500">Buy pre-loved finds, or sell your own.</p>

        <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
          {([["buy", UserRound, "I want to buy"], ["sell", Store, "I want to sell"]] as const).map(([value, Icon, label]) => (
            <button key={value} type="button" role="radio" aria-checked={accountType === value} onClick={() => setAccountType(value)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition ${accountType === value ? "border-emerald-700 bg-emerald-800 text-white" : "border-stone-300 hover:border-emerald-600 dark:border-stone-700"}`}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-stone-400">
          {accountType === "sell" ? "Seller accounts need admin approval before listing. You'll complete your application next." : "Buyer accounts are active immediately."}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Full name</label>
            <div className="relative">
              <UserRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input name="name" required placeholder="Your name" className={inputCls} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Email address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input name="email" type="email" required placeholder="you@example.com" className={inputCls} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" className={inputCls} required />
            </div>
            <ul className="mt-2 space-y-1">
              {requirements.map((r) => (
                <li key={r.label} className={`flex items-center gap-1.5 text-xs font-medium ${r.valid ? "text-emerald-600" : "text-stone-400"}`}>
                  {r.valid ? <Check size={13} /> : <X size={13} />} {r.label}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Profile photo <span className="font-normal text-stone-400">(optional)</span></span>
            <div className="flex items-center gap-3">
              {imageUrl ? (
                <span className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="" className="size-14 rounded-full object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => setImageUrl("")} className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5 text-white"><X size={12} /></button>
                </span>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex size-14 flex-col items-center justify-center gap-0.5 rounded-full border border-dashed border-stone-300 text-[10px] font-semibold text-stone-500 hover:border-emerald-600">
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} Photo
                </button>
              )}
              {imageUrl && <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800"><RefreshCw size={14} /> Change</button>}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => handleImage(e.target.files?.[0])} />
            </div>
            {imageError && <p className="mt-1 text-xs text-red-500">{imageError}</p>}
          </div>
          <button type="submit" disabled={loading || uploading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60">
            {loading ? <Loader2 size={17} className="animate-spin" /> : null} Create account
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-stone-500">
          Already have an account? <Link href="/sign-in" className="font-bold text-emerald-800 hover:underline dark:text-emerald-300">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
