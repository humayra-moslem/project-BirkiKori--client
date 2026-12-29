import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

// DashboardShell reads ?tab= via useSearchParams, which requires a Suspense
// boundary during prerendering (Next.js App Router).
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-50 dark:bg-stone-950">
          <div className="text-center">
            <div className="mx-auto size-12 animate-spin rounded-full border-4 border-stone-200 border-t-emerald-700" />
            <p className="mt-3 text-sm font-medium text-stone-500">Loading your dashboard…</p>
          </div>
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
