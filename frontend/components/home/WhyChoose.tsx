import { ShieldCheck, Send, Truck, Lock, RotateCcw } from "lucide-react";

const items = [
  { icon: ShieldCheck, title: "Trusted Sellers", desc: "Every store is verified and licensed." },
  { icon: Send, title: "Telegram Shopping", desc: "Shop directly through connected Telegram stores." },
  { icon: Truck, title: "Fast Delivery", desc: "Quick and reliable delivery to your door." },
  { icon: Lock, title: "Secure Verification", desc: "Four-digit delivery verification for safety." },
  { icon: RotateCcw, title: "Convenient Refunds", desc: "Hassle-free refund process." },
];

export default function WhyChoose() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-bold text-center mb-3">Why Choose SmartStore?</h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto mb-10">
          Enjoy a better shopping experience with trusted sellers, Telegram shopping, fast delivery, secure four-digit delivery verification, and convenient refunds.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {items.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white p-6 rounded-xl shadow-sm text-center">
              <Icon className="h-10 w-10 text-orange-500 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}