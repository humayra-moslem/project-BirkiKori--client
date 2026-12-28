import type { Role, SellerStatus } from "@/types/market";

export function normalizeRole(role?: string | null): Role {
  if (role === "admin") return "admin";
  if (role === "seller" || role === "vendor") return "seller";
  return "user";
}

export function getDashboardPath(user?: { role?: string | null; sellerStatus?: string | null } | null): string {
  const role = normalizeRole(user?.role);
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export const isApprovedSeller = (u?: { role?: string | null; sellerStatus?: string | null } | null) =>
  normalizeRole(u?.role) === "seller" && (u?.sellerStatus as SellerStatus) === "approved";

export const formatBDT = (n?: number | string) => `৳${Number(n || 0).toLocaleString("en-IN")}`;
