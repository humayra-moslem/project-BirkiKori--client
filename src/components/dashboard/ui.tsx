import type { LucideIcon } from "lucide-react";

export function StatCard({ icon: Icon, label, value, tone = "green" }: { icon: LucideIcon; label: string; value: string | number; tone?: "red" | "green" | "amber" | "stone" | "orange" }) {
  const tones: Record<string, string> = {
    red: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300",
    orange: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300",
    stone: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300",
  };
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <span className={`inline-flex size-11 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={21} /></span>
      <p className="mt-3 text-2xl font-extrabold text-stone-900 dark:text-white">{value}</p>
      <p className="text-sm text-stone-500 dark:text-stone-400">{label}</p>
    </div>
  );
}

const badge = "inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize";
const tones: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  confirmed: "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
  shipped: "bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300",
  delivered: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
  sold: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
  refunded: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-200",
  paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  unpaid: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  failed: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
  none: "bg-stone-100 text-stone-500 dark:bg-stone-800",
};

export function StatusBadge({ status }: { status?: string | null }) {
  const s = (status || "pending").toLowerCase();
  return <span className={`${badge} ${tones[s] || tones.pending}`}>{s}</span>;
}
export const OrderStatusBadge = StatusBadge;
export const ProductStatusBadge = StatusBadge;
export const PaymentStatusBadge = StatusBadge;

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center dark:border-stone-700">
      <p className="text-lg font-bold text-stone-800 dark:text-white">{title}</p>
      {text && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{text}</p>}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{message}</div>;
}

export const cardCls = "rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900";
export const inputCls = "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-60";
