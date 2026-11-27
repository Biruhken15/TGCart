import Link from "next/link";

export default function AboutCTA() {
  return (
    <section className="py-16 bg-white text-center">
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-3xl font-bold mb-3">More Than Shopping. A Better Way to Connect.</h2>
        <p className="text-gray-600 mb-8">Connecting trusted businesses, empowering sellers, and making shopping simpler through technology.</p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Link href="/shop" className="px-6 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition">Explore SmartStore</Link>
          <Link href="/store/create" className="px-6 py-3 border border-blue-900 text-blue-900 rounded-lg font-medium hover:bg-blue-50 transition">Become a Seller</Link>
        </div>
      </div>
    </section>
  );
}