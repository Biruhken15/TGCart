import { ShieldCheck, Send, Truck, Lock, RotateCcw, Store } from "lucide-react";

const items = [
  { icon: ShieldCheck, title: "Verified Businesses", desc: "Only approved and properly licensed stores can sell on our platform." },
  { icon: Send, title: "Multiple Shopping Channels", desc: "Shop through our website and connected Telegram stores." },
  { icon: Truck, title: "Fast Delivery", desc: "Integrated delivery services help customers receive orders conveniently." },
  { icon: Lock, title: "Secure Delivery", desc: "Four-digit PIN verification protects order handovers." },
  { icon: RotateCcw, title: "Convenient Refunds", desc: "Transparent refund process for eligible purchase issues." },
  { icon: Store, title: "Easy Online Selling", desc: "Businesses manage stores and reach customers through one platform." },
];

export default function Differentiators() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-10">What Makes SmartStore Different?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white p-6 rounded-xl shadow-sm">
              <Icon className="h-8 w-8 text-orange-500 mb-3" />
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}