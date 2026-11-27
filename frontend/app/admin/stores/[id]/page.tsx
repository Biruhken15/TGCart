"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Loader2, XCircle } from "lucide-react";

import { adminService } from "@/lib/admin";
import type { StoreWithLegal } from "@/lib/stores";

export default function AdminStoreDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [store, setStore] = useState<StoreWithLegal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acting, setActing] = useState(false);

  useEffect(() => {
    const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
    if (!id) return;

    const load = async () => {
      setLoading(true);
      try {
        const data = await adminService.getStoreById(id);
        setStore(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || err.message || "Failed to load store");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params]);

  const handleDecision = async (status: "approved" | "rejected") => {
    if (!store) return;
    setActing(true);
    try {
      await adminService.approveStore(store.store_info.id, status);
      const data = await adminService.getStoreById(store.store_info.id);
      setStore(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Action failed");
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading store details...
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error || "Store not found"}</div>
      </div>
    );
  }

  const { store_info, legal_info } = store;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
          <ArrowLeft className="h-4 w-4" />
          Back to stores
        </button>
        <div className="flex gap-2">
          <button type="button" disabled={acting} onClick={() => handleDecision("approved")} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            <CheckCircle2 className="h-4 w-4" /> Approve
          </button>
          <button type="button" disabled={acting} onClick={() => handleDecision("rejected")} className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            <XCircle className="h-4 w-4" /> Reject
          </button>
        </div>
      </div>

      {store_info.store_cover_url ? (
        <img src={store_info.store_cover_url} alt="cover" className="h-48 w-full rounded-2xl object-cover" />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            {store_info.store_logo_url ? (
              <img src={store_info.store_logo_url} alt="logo" className="h-20 w-20 rounded-xl object-cover" />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-indigo-100 text-2xl font-bold text-indigo-600">
                {store_info.store_name.charAt(0)}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{store_info.store_name}</h1>
              <p className="text-sm text-slate-500">{store_info.store_category}</p>
            </div>
          </div>

          <dl className="mt-4 space-y-2 text-sm text-slate-700">
            <div><dt className="font-semibold">Address</dt><dd>{store_info.store_address}</dd></div>
            <div><dt className="font-semibold">Phone</dt><dd>{store_info.store_phone}</dd></div>
            <div><dt className="font-semibold">Target audience</dt><dd>{store_info.target_audience}</dd></div>
            <div><dt className="font-semibold">Approval</dt><dd className="capitalize">{store_info.approval_status}</dd></div>
          </dl>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Legal information</h2>
          {legal_info ? (
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <div><span className="font-semibold">Business name:</span> {legal_info.legal_business_name}</div>
              <div><span className="font-semibold">TIN:</span> {legal_info.tin_number}</div>
              <div><span className="font-semibold">Trade license:</span> {legal_info.trade_license_number}</div>
              <div><span className="font-semibold">Expiry:</span> {new Date(legal_info.license_expiry_date).toLocaleDateString()}</div>
              <div><span className="font-semibold">Verification:</span> {legal_info.verification_status}</div>
              {legal_info.trade_license_document ? (
                <img src={legal_info.trade_license_document} alt="trade license" className="mt-1 h-48 w-full rounded-xl object-contain" />
              ) : null}
                {legal_info.commercial_registration_document ? (
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Commercial registration document</p>
                    <img src={legal_info.commercial_registration_document} alt="commercial registration" className="mt-1 h-48 w-full rounded-xl object-contain" />
                  </div>
                ) : null}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No legal information available.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
