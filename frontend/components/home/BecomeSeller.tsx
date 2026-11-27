import Link from "next/link";
import { Store } from "lucide-react";

export default function BecomeSeller() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <Store className="h-12 w-12 mx-auto mb-4 text-orange-500" />
        <h2 className="text-3xl font-bold mb-3">Become a Seller</h2>
        <p className="text-gray-600 max-w-2xl mx-auto mb-8">
          Bring your business online, reach more customers, and grow your sales with SmartStore. Register your business, submit your license, and get approved to start selling.
        </p>
        <Link href="/store/create" className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition">Start Selling</Link>
      </div>
    </section>
  );
}