"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeDollarSign, Ban, Check, CircleCheck, Package, Search, ShieldCheck, ShoppingBag, Star, Store, Trash2, Users, X } from "lucide-react";
import Swal from "sweetalert2";
import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/lib/roles";
import { EmptyState, ErrorBanner, StatCard, StatusBadge, btnGhost, btnPrimary, cardCls, inputCls } from "@/components/dashboard/ui";
import type { AppUser, Category, Listing, Order, Payment, Review, SellerApplication } from "@/types/market";

type Tab = "overview" | "users" | "sellers" | "listings" | "categories" | "orders" | "payments" | "reviews";
const TABS: Tab[] = ["overview", "users", "sellers", "listings", "categories", "orders", "payments", "reviews"];

interface AdminStats {
  totalUsers: number; totalSellers: number; totalBuyers: number; totalAdmins: number;
  pendingSellers: number; approvedSellers: number; pendingApplications: number;
  totalListings: number; listingStatus: Record<string, number>;
  totalOrders: number; revenue: number;
  monthlyRevenue: { _id: string; total: number; count: number }[];
  monthlyOrders: { _id: string; count: number }[];
  monthlyListings: { _id: string; count: number }[];
  popularCategories: { _id?: string; categoryName?: string; count: number }[];
  sellerApprovalTrends: { _id: string; count: number }[];
}

const confirm = async (title: string, text = "", confirmText = "Confirm", danger = false) =>
  (await Swal.fire({ title, text, icon: danger ? "warning" : "question", showCancelButton: true, confirmButtonText: confirmText, confirmButtonColor: danger ? "#dc2626" : "#065f46" })).isConfirmed;

const fail = (e: unknown) => Swal.fire({ icon: "error", title: "Action failed", text: e instanceof ApiError ? e.message : "Try again", confirmButtonColor: "#065f46" });

function AdminInner() {
  const params = useSearchParams();
  const tabParam = params.get("tab") as Tab | null;
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : "overview";
  const { data: session } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role;

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [apps, setApps] = useState<SellerApplication[]>([]);
  const [appFilter, setAppFilter] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatus, setListingStatus] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (role !== "admin") return;
    apiGet<AdminStats>("/api/dashboard/admin").then(setStats).catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load stats"));
  }, [role]);

  const loadUsers = useCallback(async () => {
    try { setUsers(await apiGet<AppUser[]>(`/api/users${userSearch ? `?search=${encodeURIComponent(userSearch)}` : ""}`)); } catch (e) { setError(e instanceof ApiError ? e.message : ""); }
  }, [userSearch]);
  const loadApps = useCallback(async () => { try { setApps(await apiGet<SellerApplication[]>(`/api/seller-applications${appFilter ? `?status=${appFilter}` : ""}`)); } catch { /* noop */ } }, [appFilter]);
  const loadListings = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (listingStatus) qs.set("status", listingStatus);
      if (listingSearch) qs.set("search", listingSearch);
      const d = await apiGet<{ listings: Listing[] }>(`/api/listings/admin/all?${qs}&limit=100`);
      setListings(d.listings || []);
    } catch { /* noop */ }
  }, [listingStatus, listingSearch]);
  const loadCategories = useCallback(async () => { try { setCategories(await apiGet<Category[]>("/api/categories")); } catch { /* noop */ } }, []);
  const loadOrders = useCallback(async () => { try { setOrders(await apiGet<Order[]>("/api/orders/admin/all")); } catch { /* noop */ } }, []);
  const loadPayments = useCallback(async () => { try { setPayments(await apiGet<Payment[]>("/api/payments/admin/all")); } catch { /* noop */ } }, []);
  const loadReviews = useCallback(async () => { try { setReviews(await apiGet<Review[]>("/api/reviews/admin/all")); } catch { /* noop */ } }, []);

  useEffect(() => { if (tab === "users") loadUsers(); }, [tab, loadUsers]);
  useEffect(() => { if (tab === "sellers") loadApps(); }, [tab, loadApps]);
  useEffect(() => { if (tab === "listings") loadListings(); }, [tab, loadListings]);
  useEffect(() => { if (tab === "categories") loadCategories(); }, [tab, loadCategories]);
  useEffect(() => { if (tab === "orders") loadOrders(); }, [tab, loadOrders]);
  useEffect(() => { if (tab === "payments") loadPayments(); }, [tab, loadPayments]);
  useEffect(() => { if (tab === "reviews") loadReviews(); }, [tab, loadReviews]);

  const reviewApp = async (a: SellerApplication, status: "approved" | "rejected") => {
    if (!(await confirm(`${status === "approved" ? "Approve" : "Reject"} seller application?`, a.businessName, status === "approved" ? "Approve" : "Reject"))) return;
    try { await apiPatch(`/api/seller-applications/${a._id}`, { status }); loadApps(); apiGet<AdminStats>("/api/dashboard/admin").then(setStats).catch(() => {}); }
    catch (e) { fail(e); }
  };

  const toggleBan = async (u: AppUser) => {
    const next = !u.isBanned;
    if (!(await confirm(next ? "Ban this user?" : "Unban this user?", u.email, next ? "Ban" : "Unban", next))) return;
    try { await apiPatch(`/api/users/${u.id}/ban`, { isBanned: next }); loadUsers(); } catch (e) { fail(e); }
  };

  const promote = async (u: AppUser) => {
    if (!(await confirm("Promote to approved seller?", u.email, "Promote"))) return;
    try { await apiPatch(`/api/users/${u.id}/promote-seller`, {}); loadUsers(); } catch (e) { fail(e); }
  };

  const updateListingStatus = async (l: Listing, status: string) => {
    try { await apiPatch(`/api/listings/${l._id}/status`, { status }); loadListings(); } catch (e) { fail(e); }
  };
  const toggleFeature = async (l: Listing) => {
    try { await apiPatch(`/api/listings/${l._id}/feature`, { isFeatured: !l.isFeatured }); loadListings(); } catch (e) { fail(e); }
  };
  const deleteListing = async (l: Listing) => {
    if (!(await confirm("Remove this listing?", l.title, "Remove", true))) return;
    try { await apiDelete(`/api/listings/${l._id}`); loadListings(); } catch (e) { fail(e); }
  };

  const createCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try { await apiPost("/api/categories", { name: String(fd.get("name")), description: String(fd.get("description") || ""), image: String(fd.get("image") || "") }); (e.target as HTMLFormElement).reset(); loadCategories(); }
    catch (err) { fail(err); }
  };
  const deleteCategory = async (c: Category) => {
    if (!(await confirm("Delete this category?", `${c.name} — listings using it will block deletion.`, "Delete", true))) return;
    try { await apiDelete(`/api/categories/${c._id}`); loadCategories(); } catch (err) { fail(err); }
  };

  const refundOrder = async (o: Order) => {
    if (!(await confirm("Mark this order refunded?", o.listingTitle, "Refund"))) return;
    try { await apiPatch(`/api/orders/${o._id}/status`, { status: "refunded" }); loadOrders(); } catch (e) { fail(e); }
  };

  const deleteReview = async (r: Review) => {
    if (!(await confirm("Remove this review?", "This cannot be undone.", "Remove", true))) return;
    try { await apiDelete(`/api/reviews/${r._id}`); loadReviews(); } catch (e) { fail(e); }
  };

  if (session?.user && role !== "admin") {
    return <ErrorBanner message="Admin access only. This dashboard is restricted to BikriKori administrators." />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold"><ShieldCheck className="text-emerald-700 dark:text-emerald-300" /> Admin Dashboard</h2>
        <p className="text-sm text-stone-500">Users, seller applications, listings, categories, orders, transactions and reviews. All statistics come from MongoDB aggregation.</p>
      </div>
      {error && <ErrorBanner message={error} />}

      {tab === "overview" && (
        stats ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={Users} label="Total users" value={stats.totalUsers} tone="green" />
              <StatCard icon={Store} label={`Sellers (${stats.approvedSellers} approved)`} value={stats.totalSellers} tone="amber" />
              <StatCard icon={Package} label={`Pending sellers (${stats.pendingApplications} applications)`} value={stats.pendingSellers} tone="stone" />
              <StatCard icon={Package} label="Listings" value={stats.totalListings} tone="green" />
              <StatCard icon={ShoppingBag} label="Orders" value={stats.totalOrders} tone="stone" />
              <StatCard icon={BadgeDollarSign} label="Revenue (paid)" value={formatBDT(stats.revenue)} tone="amber" />
              <StatCard icon={Users} label="Buyers" value={stats.totalBuyers} tone="green" />
              <StatCard icon={ShieldCheck} label="Active listings" value={(stats.listingStatus.approved || 0) + (stats.listingStatus.active || 0)} tone="stone" />
            </div>
            <div className="grid gap-5 lg:grid-cols-3">
              <section className={`${cardCls}`}>
                <h3 className="font-extrabold">Monthly revenue</h3>
                {stats.monthlyRevenue.length === 0 ? <p className="mt-2 text-sm text-stone-500">No paid orders yet.</p> : (
                  <ul className="mt-3 space-y-1.5 text-sm">{stats.monthlyRevenue.map((m) => <li key={m._id} className="flex justify-between"><span className="text-stone-500">{m._id}</span><strong>{formatBDT(m.total)}</strong></li>)}</ul>
                )}
              </section>
              <section className={`${cardCls}`}>
                <h3 className="font-extrabold">Monthly orders / listings</h3>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {stats.monthlyOrders.map((m) => <li key={m._id} className="flex justify-between"><span className="text-stone-500">{m._id}</span><span>{m.count} order(s)</span></li>)}
                  {stats.monthlyListings.map((m) => <li key={`l${m._id}`} className="flex justify-between"><span className="text-stone-500">{m._id}</span><span>{m.count} listing(s)</span></li>)}
                  {stats.monthlyOrders.length === 0 && stats.monthlyListings.length === 0 && <li className="text-stone-500">No activity yet.</li>}
                </ul>
              </section>
              <section className={`${cardCls}`}>
                <h3 className="font-extrabold">Popular categories · Seller approvals</h3>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {stats.popularCategories.map((c, i) => <li key={i} className="flex justify-between"><span>{c.categoryName || "Category"}</span><strong>{c.count}</strong></li>)}
                  {stats.sellerApprovalTrends.map((m) => <li key={`s${m._id}`} className="flex justify-between text-stone-500"><span>Approved {m._id}</span><span>{m.count}</span></li>)}
                </ul>
              </section>
            </div>
          </div>
        ) : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>
      )}

      {tab === "users" && (
        <div className="space-y-4">
          <label className="relative block max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input className={`${inputCls} pl-9`} value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search by name or email…" />
          </label>
          {users.length === 0 ? <EmptyState title="No users found" text="Try a different search." /> : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-400 dark:border-stone-800"><tr>{["User", "Role", "Seller status", "Business", "Actions"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                      <td className="px-4 py-3"><p className="font-bold">{u.name}</p><p className="text-xs text-stone-400">{u.email}</p></td>
                      <td className="px-4 py-3 capitalize">{u.role}{u.isBanned ? <span className="ml-2 text-xs font-bold text-red-500">banned</span> : null}</td>
                      <td className="px-4 py-3"><StatusBadge status={u.sellerStatus || "none"} /></td>
                      <td className="px-4 py-3">{u.businessName || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {u.role === "user" && <button type="button" onClick={() => promote(u)} className={btnGhost}>Promote to seller</button>}
                          <button type="button" onClick={() => toggleBan(u)} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"><Ban size={13} /> {u.isBanned ? "Unban" : "Ban"}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "sellers" && (
        <div className="space-y-4">
          <select className={`${inputCls} max-w-xs`} value={appFilter} onChange={(e) => setAppFilter(e.target.value)}>
            <option value="">All applications</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
          </select>
          {apps.length === 0 ? <EmptyState title="No applications" text="Seller applications will appear here for review." /> : (
            <div className="space-y-3">
              {apps.map((a) => (
                <article key={a._id} className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold">{a.businessName}</p>
                      <p className="text-xs text-stone-400">{a.applicantName} · {a.applicantEmail} · {new Date(a.createdAt).toLocaleDateString()}</p>
                      <p className="mt-1 max-w-xl text-sm text-stone-600 dark:text-stone-300">{a.businessDescription}</p>
                      <p className="mt-1 text-xs"><a className="font-semibold text-emerald-800 underline dark:text-emerald-300" href={a.nidOrDocument} target="_blank" rel="noreferrer">View NID/document</a></p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  {a.status === "pending" && (
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => reviewApp(a, "approved")} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-sm font-bold text-white hover:bg-emerald-700"><Check size={15} /> Approve</button>
                      <button type="button" onClick={() => reviewApp(a, "rejected")} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-sm font-bold text-red-600 hover:bg-red-50"><X size={15} /> Reject</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "listings" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <label className="relative flex-1 min-w-56">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input className={`${inputCls} pl-9`} value={listingSearch} onChange={(e) => setListingSearch(e.target.value)} placeholder="Search listings…" />
            </label>
            <select className={`${inputCls} max-w-48`} value={listingStatus} onChange={(e) => setListingStatus(e.target.value)}>
              <option value="">All statuses</option>{["pending", "approved", "active", "rejected", "sold"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>
          {listings.length === 0 ? <EmptyState title="No listings found" text="Try different filters." /> : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-400 dark:border-stone-800"><tr>{["Listing", "Price", "Seller", "Views", "Status", "Actions"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
                <tbody>
                  {listings.map((l) => (
                    <tr key={l._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                      <td className="px-4 py-3"><p className="font-bold">{l.title}{l.isFeatured ? <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-stone-900">Featured</span> : null}</p><p className="text-xs text-stone-400">{l.category} · {l.location}</p></td>
                      <td className="px-4 py-3 font-bold">{formatBDT(l.price)}</td>
                      <td className="px-4 py-3">{l.sellerName}</td>
                      <td className="px-4 py-3">{l.views || 0}</td>
                      <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {l.status === "pending" && <button type="button" onClick={() => updateListingStatus(l, "approved")} className="rounded-lg bg-emerald-800 px-2.5 py-1.5 text-xs font-bold text-white">Approve</button>}
                          {l.status === "pending" && <button type="button" onClick={() => updateListingStatus(l, "rejected")} className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-600">Reject</button>}
                          <button type="button" onClick={() => toggleFeature(l)} className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-bold dark:border-stone-700">{l.isFeatured ? "Unfeature" : "Feature"}</button>
                          <button type="button" onClick={() => deleteListing(l)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50" aria-label="Remove listing"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "categories" && (
        <div className="space-y-4">
          <form onSubmit={createCategory} className={`${cardCls} grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]`}>
            <input name="name" required className={inputCls} placeholder="Category name" />
            <input name="description" className={inputCls} placeholder="Description" />
            <input name="image" className={inputCls} placeholder="Image URL" />
            <button type="submit" className={btnPrimary}>Add category</button>
          </form>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div key={c._id} className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                <div><p className="font-bold">{c.name}</p><p className="text-xs text-stone-400">{c.description} · {c.listingCount ?? 0} listing(s)</p></div>
                <button type="button" onClick={() => deleteCategory(c)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label={`Delete ${c.name}`}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        orders.length === 0 ? <EmptyState title="No orders" text="Orders will appear here." /> : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-400 dark:border-stone-800"><tr>{["Order", "Buyer", "Seller", "Amount", "Order status", "Payment", "Action"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                    <td className="px-4 py-3"><p className="font-bold">{o.listingTitle}</p><p className="text-xs text-stone-400">#{o._id.slice(-8)} · {new Date(o.createdAt).toLocaleDateString()}</p></td>
                    <td className="px-4 py-3">{o.buyerName || o.buyerEmail}</td>
                    <td className="px-4 py-3">{o.sellerName}</td>
                    <td className="px-4 py-3 font-bold">{formatBDT(o.amount)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="px-4 py-3">{o.paymentStatus === "paid" && o.status !== "refunded" && <button type="button" onClick={() => refundOrder(o)} className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-bold dark:border-stone-700">Mark refunded</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === "payments" && (
        payments.length === 0 ? <EmptyState title="No transactions" text="Stripe payments will appear here after verification." /> : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-400 dark:border-stone-800"><tr>{["Transaction", "Order", "Buyer", "Seller", "Amount", "Method", "Status"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-b border-stone-100 last:border-0 dark:border-stone-800">
                    <td className="max-w-44 truncate px-4 py-3 text-xs">{p.transactionId || p.stripeSessionId || "—"}</td>
                    <td className="px-4 py-3 text-xs">#{String(p.orderId).slice(-8)}</td>
                    <td className="px-4 py-3">{p.buyerName || p.buyerEmail || "—"}</td>
                    <td className="px-4 py-3">{p.sellerName || "—"}</td>
                    <td className="px-4 py-3 font-bold">{formatBDT(p.amount)}</td>
                    <td className="px-4 py-3 capitalize">{p.method || "stripe"}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === "reviews" && (
        reviews.length === 0 ? <EmptyState title="No reviews" text="User reviews will appear here for moderation." /> : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <article key={r._id} className="flex items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
                <div>
                  <p className="flex items-center gap-1 text-amber-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}<span className="ml-1 text-xs text-stone-400">{new Date(r.createdAt).toLocaleDateString()}</span></p>
                  <p className="mt-1 text-sm">{r.comment || "—"}</p>
                  <p className="text-xs text-stone-400">Order #{String(r.orderId).slice(-8)}</p>
                </div>
                <button type="button" onClick={() => deleteReview(r)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label="Remove review"><Trash2 size={16} /></button>
              </article>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}>
      <AdminInner />
    </Suspense>
  );
}