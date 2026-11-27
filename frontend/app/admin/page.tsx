"use client";

import Link from "next/link";
import { ArrowRight, BadgeCheck, ShoppingBag, UserRoundCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { adminService, type StoreStats, type UserStats } from "@/lib/admin";

export default function AdminDashboard() {
  const [userStats, setUserStats] = useState<UserStats>({
    total: 0,
    active: 0,
    inactive: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [storeStats, setStoreStats] = useState<StoreStats>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [users, stores] = await Promise.all([
          adminService.getUserStats(),
          adminService.getStoreStats(),
        ]);
        setUserStats(users);
        setStoreStats(stores);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">Overview</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Admin dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/users" className="inline-flex items-center gap-2 rounded-xl bg-[#d91b71] px-4 py-2.5 text-sm font-semibold text-white">
            Users
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/admin/stores" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">
            Stores
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Users</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard title="Total users" value={loading ? "—" : userStats.total} subtitle="All registered users" tone="pink" Icon={Users} />
          <AdminStatCard title="Active users" value={loading ? "—" : userStats.active} subtitle="Accounts enabled" tone="green" Icon={UserRoundCheck} />
          <AdminStatCard title="Pending users" value={loading ? "—" : userStats.pending} subtitle="Awaiting verification" tone="amber" Icon={Users} />
          <AdminStatCard title="Approved users" value={loading ? "—" : userStats.approved} subtitle="Verified accounts" tone="blue" Icon={BadgeCheck} />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Stores</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard title="Total stores" value={loading ? "—" : storeStats.total} subtitle="All submitted stores" tone="slate" Icon={ShoppingBag} />
          <AdminStatCard title="Pending" value={loading ? "—" : storeStats.pending} subtitle="Awaiting review" tone="amber" Icon={ShoppingBag} />
          <AdminStatCard title="Approved" value={loading ? "—" : storeStats.approved} subtitle="Accepted stores" tone="green" Icon={BadgeCheck} />
          <AdminStatCard title="Rejected" value={loading ? "—" : storeStats.rejected} subtitle="Declined stores" tone="pink" Icon={ShoppingBag} />
        </div>
      </section>
    </div>
  );
}
