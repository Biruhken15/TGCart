"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Home, LogOut, Search, ShoppingBag, Users } from "lucide-react";
import { getCurrentUser, isAuthenticated } from "@/lib/api";

const navigation = [
  { href: "/admin", label: "Dashboard", icon: Home },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/stores", label: "Stores", icon: ShoppingBag },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (pathname === "/admin/login") { setReady(true); return; }
    if (!isAuthenticated()) { router.replace("/admin/login"); return; }
    const user = getCurrentUser();
    if (!user || user.role !== "admin") { router.replace("/"); return; }
    setReady(true);
  }, [pathname, router]);

  if (pathname === "/admin/login") return <>{children}</>;
  if (!ready) return <div className="min-h-screen flex items-center justify-center bg-[#f3f4f8]"><div className="animate-pulse text-slate-500">Loading admin…</div></div>;

  return (
    <div className="min-h-screen bg-[#f3f4f8] text-slate-900">
      <div className="flex min-h-screen">
        <aside className="w-72 shrink-0 bg-[#d91b71] text-white shadow-xl shadow-pink-900/10">
          <div className="border-b border-white/20 px-6 py-6">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-lg font-bold">S</div>
              <span className="text-3xl font-extrabold tracking-tight">SmartStore</span>
            </Link>
          </div>

          <nav className="space-y-2 px-4 py-6">
            {navigation.map(({ href, label, icon: Icon }) => {
              const active = href === pathname || (href === "/admin" && pathname === "/admin");

              return (
                <Link
                  key={label}
                  href={href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active ? "bg-white text-[#d91b71] shadow-sm" : "text-white/90 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-white/20 px-4 py-5">
            <button
              onClick={() => {
                localStorage.clear();
                router.replace("/admin/login");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-white/90 transition hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white/90 px-6 py-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
                  <span className="text-xl leading-none">≡</span>
                </button>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex w-full max-w-md items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-500">
                  <Search className="h-4 w-4" />
                  <input
                    aria-label="Search dashboard"
                    placeholder="Search here"
                    className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-2.5 py-2 shadow-sm ring-1 ring-slate-100">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#d91b71] via-violet-500 to-pink-400 text-sm font-bold text-white shadow-sm">
                    {getCurrentUser()?.first_name?.[0]?.toUpperCase() ?? "A"}
                  </div>
                  <div className="pr-1 text-right">
                    <div className="text-sm font-bold tracking-tight text-slate-900">
                      {getCurrentUser()?.first_name ?? "Admin"} {getCurrentUser()?.last_name ?? "User"}
                    </div>
                    <div className="flex items-center justify-end gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Super admin
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

