import Link from "next/link";

export default function AboutHero() {
  return (
    <section className="bg-gradient-to-br from-orange-50 to-blue-50 py-20 text-center">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">Bringing Businesses and Customers Together.</h1>
        <p className="text-lg text-gray-600 mb-6">
          SmartStore is a digital commerce platform designed to connect customers with trusted businesses through one convenient online marketplace.
        </p>
        <p className="text-gray-600">
          We help businesses establish their online presence, showcase their products, and reach more customers through personalized online stores and Telegram integration. Customers can discover products, shop confidently, and enjoy convenient payment and delivery services.
        </p>
        <p className="text-gray-600 mt-4">Our goal is to make online shopping easier, safer, and more accessible for everyone.</p>
      </div>
    </section>
  );
}