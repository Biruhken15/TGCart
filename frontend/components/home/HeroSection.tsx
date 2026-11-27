import Link from "next/link";
import { ShoppingBag, Store } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="bg-gradient-to-br from-orange-50 to-blue-50 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
          New Era of Shopping in Ethiopia
        </h1>
        <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-2">
          Unlocked by Sheger Store
        </p>
        <p className="text-base md:text-lg text-gray-500 max-w-3xl mx-auto mb-4">
          አዲስ ዘመን የግብይት — በሸገር ስቶር
        </p>
        <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          Discover amazing products from trusted and verified stores. Shop online or through Telegram and enjoy convenient, secure shopping with fast delivery.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link href="/shop" className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" /> Explore Products
          </Link>
          <Link href="/shop" className="px-6 py-3 border border-blue-900 text-blue-900 rounded-lg font-medium hover:bg-blue-50 transition flex items-center gap-2">
            <Store className="h-5 w-5" /> Discover Stores
          </Link>
        </div>
      </div>
    </section>
  );
}
