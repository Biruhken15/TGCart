import Link from "next/link";
import { Send } from "lucide-react";

export default function TelegramShopping() {
  return (
    <section className="py-16 bg-blue-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
        <Send className="h-12 w-12 mx-auto mb-4 text-orange-400" />
        <h2 className="text-3xl font-bold mb-3">Telegram Shopping</h2>
        <p className="text-blue-100 max-w-2xl mx-auto mb-8">
          Discover products and shop directly through connected Telegram stores. Enjoy another convenient way to explore and purchase your favorite products.
        </p>
        <Link href="/shop" className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition">Shop on Telegram</Link>
      </div>
    </section>
  );
}