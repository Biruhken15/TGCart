"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Ban, CheckCircle2, Eye, Loader2, Trash2 } from "lucide-react";

import { Pagination } from "@/components/admin/pagination";
import { adminService, type AdminUser } from "@/lib/admin";

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  const loadUsers = async (currentPage = page) => {
    setLoading(true);
    setError("");
    try {
      const payload = await adminService.getUsers(currentPage, 10);
      setUsers(payload.items);
      setTotal(payload.total);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(page);
  }, [page]);

  const handleToggle = async (user: AdminUser) => {
    try {
      await adminService.toggleUserStatus(user.id, !user.is_active);
      loadUsers(page);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Action failed");
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Delete this user? This action cannot be undone.")) return;

    try {
      await adminService.deleteUser(userId);
      setUsers((prev) => prev.filter((user) => user.id !== userId));
      setTotal((prev) => Math.max(0, prev - 1));
      loadUsers(page);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Management</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Users</h1>
        </div>
        <Link href="/admin" className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
          Back to dashboard
        </Link>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading users...
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No users found.</td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="cursor-pointer transition hover:bg-slate-50"
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("button")) return;
                      router.push(`/admin/users/${user.id}`);
                    }}
                  >
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">
                        {user.first_name} {user.last_name}
                      </div>
                      <div className="text-xs text-slate-500">@{user.username || "n/a"}</div>
                    </td>
                    <td className="px-4 py-4">{user.email || "—"}</td>
                    <td className="px-4 py-4">{user.phone_number || "—"}</td>
                    <td className="px-4 py-4 capitalize">{user.role}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          user.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-4">{new Date(user.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            router.push(`/admin/users/${user.id}`);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleToggle(user);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          {user.is_active ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                          {user.is_active ? "Disable" : "Enable"}
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            handleDelete(user.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700"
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
        {!loading && total > 0 ? (
          <Pagination page={page} pageSize={10} totalItems={total} onPageChange={setPage} />
        ) : null}
      </div>
    </div>
  );
}
