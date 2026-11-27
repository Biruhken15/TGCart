"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { getCurrentUser, clearTokens, isAuthenticated, type User } from "@/lib/api";

export default function ProfileMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => { setUser(getCurrentUser()); }, []);

  if (pathname?.startsWith("/admin")) return null;
  if (!isAuthenticated() || !user) return null;

  const initial = (user.first_name?.[0] || user.username?.[0] || "U").toUpperCase();

  return (
    <div className="fixed top-4 right-4 z-[70]">
      <button onClick={() => setOpen((v) => !v)} className="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center shadow-lg hover:bg-indigo-700 transition" aria-label="Profile menu">{initial}</button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2">
          <div className="px-4 py-2 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">{user.first_name} {user.last_name}</p>
            <p className="text-xs text-gray-500 truncate">{user.email || user.phone_number}</p>
          </div>
          <Link href="/account" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setOpen(false)}>My Account</Link>
          <Link href="/store/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setOpen(false)}>My Store</Link>
          <Link href="/orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setOpen(false)}>My Orders</Link>
          <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50" onClick={() => { clearTokens(); setOpen(false); router.push("/login"); }}>Sign out</button>
        </div>
      )}
    </div>
  );
}
