"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle, ShieldCheck, Trash2 } from "lucide-react";

import { Pagination } from "@/components/admin/pagination";
import { adminService } from "@/lib/admin";
import type { StoreWithLegal } from "@/lib/stores";

const tabs = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
] as const;

const badgeStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
  all: "bg-slate-100 text-slate-700",
};

export default function AdminStoresPage() {
  const router = useRouter();
  const [stores, setStores] = useState<StoreWithLegal[]>([]);
  const [status, setStatus] = useState<(typeof tabs)[number]["key"]>("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStores = async (currentPage = page) => {
    setLoading(true);
    setError("");
    try {
      const payload = await adminService.getStores(currentPage, 10, status);
      setStores(payload.items);
      setTotal(payload.total);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Failed to load stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [status]);

  useEffect(() => {
    loadStores(page);
  }, [page, status]);

  const handleApprove = async (storeId: string, approvalStatus: "approved" | "rejected") => {
    try {
      await adminService.approveStore(storeId, approvalStatus);
      loadStores(page);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Action failed");
    }
  };

  const handleDelete = async (storeId: string) => {
    if (!confirm("Delete this store and its legal records?")) return;
    try {
      await adminService.deleteStore(storeId);
      setStores((prev) => prev.filter((store) => store.store_info.id !== storeId));
      setTotal((prev) => Math.max(0, prev - 1));
      loadStores(page);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Management</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Stores</h1>
        </div>
        <Link href="/admin" className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
          Back to dashboard
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatus(tab.key)}
              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                status === tab.key
                  ? "bg-[#d91b71] text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading stores...
                    </div>
                  </td>
                </tr>
              ) : stores.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No stores found.</td>
                </tr>
              ) : (
                stores.map((store) => (
                  <tr key={store.store_info.id} className="cursor-pointer transition hover:bg-slate-50" onClick={() => router.push(`/admin/stores/${store.store_info.id}`)}>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">{store.store_info.store_name}</div>
                      <div className="text-xs text-slate-500">{store.store_info.store_address}</div>
                    </td>
                    <td className="px-4 py-4">{store.store_info.store_category}</td>
                    <td className="px-4 py-4">{store.store_info.user_id || "N/A"}</td>
                    <td className="px-4 py-4">{store.store_info.store_phone}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeStyles[store.store_info.approval_status]}`}>
                        {store.store_info.approval_status}
                      </span>
                    </td>
                    <td className="px-4 py-4">{new Date(store.store_info.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleApprove(store.store_info.id, "approved"); }}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleApprove(store.store_info.id, "rejected"); }}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDelete(store.store_info.id); }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && total > 0 ? <Pagination page={page} pageSize={10} totalItems={total} onPageChange={setPage} /> : null}
      </div>
    </div>
  );
}
