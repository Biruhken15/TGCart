import Link from "next/link";

const links = ["About SmartStore", "Contact Us", "Help Center", "Delivery Information", "Refund Policy", "Terms and Conditions", "Privacy Policy"];

export default function FooterSection() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white font-bold text-lg mb-3">SmartStore</h3>
          <p className="text-sm">Your trusted e-commerce marketplace.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l}><Link href="#" className="hover:text-white transition">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Follow Us</h4>
          <div className="flex gap-3 text-sm">
            <Link href="#" className="hover:text-white">Facebook</Link>
            <Link href="#" className="hover:text-white">Telegram</Link>
            <Link href="#" className="hover:text-white">Instagram</Link>
          </div>
        </div>
      </div>
      <div className="text-center text-xs text-gray-500 mt-8">© {new Date().getFullYear()} SmartStore. All rights reserved.</div>
    </footer>
  );
}