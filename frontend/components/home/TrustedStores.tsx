"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Store as StoreIcon } from "lucide-react";
import { storesService } from "@/lib/stores";
import type { StoreWithLegal } from "@/lib/stores";

export default function TrustedStores() {
  const [stores, setStores] = useState<StoreWithLegal[]>([]);
  useEffect(() => {
    storesService.getApprovedStores(12).then(setStores).catch(() => setStores([]));
  }, []);

  const items = stores.length ? [...stores, ...stores] : [];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-bold text-center mb-3">Trusted Stores</h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto mb-10">
          Shop confidently from officially approved and licensed businesses. Every selling store goes through our verification process.
        </p>
        <div className="overflow-hidden">
          <div className="flex gap-4 w-max animate-marquee hover:[animation-play-state:paused]">
            {items.map((s, i) => {
              const info = s.store_info;
              return (
                <Link key={`${info.id}-${i}`} href={`/store/${info.id}`} className="min-w-[160px] flex flex-col items-center gap-2 p-4 rounded-xl border bg-gray-50 hover:shadow-md transition">
                  {info.store_logo_url ? (
                    <img src={info.store_logo_url} alt={info.store_name} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <StoreIcon className="h-8 w-8 text-green-600" />
                  )}
                  <span className="text-sm font-medium text-gray-700 text-center line-clamp-1">{info.store_name}</span>
                  <span className="text-xs text-gray-500">{info.store_category}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 25s linear infinite;
        }
      `}</style>
    </section>
  );
}