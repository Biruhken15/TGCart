"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchShopProducts, formatPrice } from "@/lib/shop";
import type { ShopProduct } from "@/lib/shop";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  useEffect(() => { fetchShopProducts().then((p) => setProducts(p.items.slice(0, 8))); }, []);

  const items = products.length ? [...products, ...products] : [];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-bold text-center mb-3">Featured Products</h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto mb-10">
          Discover popular products, new arrivals, and great deals from our approved stores.
        </p>
        <div className="overflow-hidden">
          <div className="flex gap-6 w-max animate-marquee hover:[animation-play-state:paused]">
            {items.map((p, i) => (
              <Link key={`${p.id}-${i}`} href={`/shop/${p.id}`} className="min-w-[160px] sm:min-w-[220px] bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden">
                <img src={p.image_url} alt={p.name} className="w-full h-28 sm:h-36 object-cover" />
                <div className="p-2 sm:p-3">
                  <p className="text-[10px] sm:text-xs text-gray-500">{p.store_name}</p>
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-1">{p.name}</h3>
                  <p className="text-xs sm:text-sm text-orange-500 font-bold mt-1">{formatPrice(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="text-center mt-8">
          <Link href="/shop" className="px-6 py-3 bg-blue-900 text-white rounded-lg font-medium hover:bg-blue-800 transition">View All Products</Link>
        </div>
      </div>
      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </section>
  );
}