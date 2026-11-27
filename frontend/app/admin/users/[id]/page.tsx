"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Ban, CheckCircle2, Loader2, ShieldAlert, UserRound } from "lucide-react";

import { adminService, type AdminUser } from "@/lib/admin";

export default function AdminUserDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
    if (!id) return;

    const loadUser = async () => {
      setLoading(true);
      try {
        const data = await adminService.getUserById(id);
        setUser(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || err.message || "Failed to load user");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [params]);

  const handleToggleStatus = async () => {
    if (!user) return;
    try {
      const updated = await adminService.toggleUserStatus(user.id, !user.is_active);
      setUser(updated);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Update failed");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading user details...
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error || "User not found"}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
          <ArrowLeft className="h-4 w-4" />
          Back to users
        </button>
        <Link href="/admin/users" className="inline-flex items-center rounded-xl bg-[#d91b71] px-4 py-2 text-sm font-semibold text-white">
          Manage users
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 text-xl font-bold text-white">
                {user.first_name?.[0]?.toUpperCase() ?? "U"}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{user.first_name} {user.last_name}</h1>
                <p className="text-sm text-slate-500">@{user.username || "username not set"}</p>
              </div>
            </div>
            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${user.is_active ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
              {user.is_active ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Email</p>
              <p className="mt-2 text-base font-medium text-slate-800">{user.email || "—"}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Phone</p>
              <p className="mt-2 text-base font-medium text-slate-800">{user.phone_number || "—"}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Role</p>
              <p className="mt-2 text-base font-medium capitalize text-slate-800">{user.role}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Verified</p>
              <p className="mt-2 text-base font-medium text-slate-800">{user.is_verified ? "Verified" : "Pending verification"}</p>
            </div>
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-[#d91b71]" />
            <h2 className="text-xl font-bold text-slate-900">Admin actions</h2>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={handleToggleStatus}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
            >
              {user.is_active ? <Ban className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
              {user.is_active ? "Disable account" : "Enable account"}
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!confirm("Delete this user?")) return;
                try {
                  await adminService.deleteUser(user.id);
                  router.push("/admin/users");
                } catch (err: any) {
                  setError(err.response?.data?.detail || err.message || "Delete failed");
                }
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
            >
              <UserRound className="h-4 w-4" />
              Delete user
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
