import Link from "next/link";
import { Smartphone, Shirt, Home as HomeIcon, Sparkles, Dumbbell, Book, Briefcase, Laptop } from "lucide-react";

const cats = [
  { name: "Electronics", icon: Laptop },
  { name: "Fashion", icon: Shirt },
  { name: "Home & Garden", icon: HomeIcon },
  { name: "Beauty", icon: Sparkles },
  { name: "Sports", icon: Dumbbell },
  { name: "Books", icon: Book },
  { name: "Office", icon: Briefcase },
  { name: "Mobile", icon: Smartphone },
];

export default function PopularCategories() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl font-bold text-center mb-3">Popular Categories</h2>
        <p className="text-gray-600 text-center max-w-2xl mx-auto mb-10">
          Explore a variety of products across different categories and find everything you need in one marketplace.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {cats.map(({ name, icon: Icon }) => (
            <Link key={name} href={`/shop?category=${encodeURIComponent(name)}`} className="flex flex-col items-center gap-2 p-4 rounded-xl border hover:shadow-md hover:border-orange-300 transition">
              <Icon className="h-8 w-8 text-orange-500" />
              <span className="text-sm font-medium text-gray-700">{name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}