"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { ShoppingCart, User as UserIcon, Store as StoreIcon, Heart, Menu, X, ChevronDown, Bell, LogOut } from "lucide-react"
import { useRouter, usePathname } from "next/navigation"
import { isAuthenticated, getCurrentUser, clearTokens, type User } from "@/lib/api"

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  if (pathname?.startsWith("/admin")) return null
  const [user, setUser] = useState<User | null>(null)
  const [cartCount, setCartCount] = useState(0)
  const [wishlistCount, setWishlistCount] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const update = () => {
      setUser(getCurrentUser())
      const rawCart = localStorage.getItem("cart_items")
      const rawWish = localStorage.getItem("wishlist_items")
      setCartCount(rawCart ? (JSON.parse(rawCart) as any[]).length : 0)
      setWishlistCount(rawWish ? (JSON.parse(rawWish) as any[]).length : 0)
    }
    update()
    window.addEventListener("storage", update)
    window.addEventListener("cart-updated", update)
    window.addEventListener("wishlist-updated", update)
    return () => {
      window.removeEventListener("storage", update)
      window.removeEventListener("cart-updated", update)
      window.removeEventListener("wishlist-updated", update)
    }
  }, [pathname])

  const handleLogout = () => {
    clearTokens()
    if (typeof window !== "undefined") {
      localStorage.removeItem("cart_items")
      localStorage.removeItem("wishlist_items")
      window.dispatchEvent(new Event("cart-updated"))
      window.dispatchEvent(new Event("wishlist-updated"))
    }
    setUser(null)
    setUserMenuOpen(false)
    router.push("/login")
  }

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: "About", href: "/about" },
  ]

  const loggedIn = isAuthenticated() && !!user
  const [currency, setCurrency] = useState("USD")
  const [language, setLanguage] = useState("EN")


  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="bg-gray-50 border-b border-gray-100 text-xs text-gray-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-9">
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-orange-500 transition-colors">Contact</Link>
            <span className="text-gray-300">|</span>
            <a href="mailto:support@shegerstore.com" className="hover:text-orange-500 transition-colors hidden sm:inline">support@shegerstore.com</a>
          </div>
          <div className="flex items-center gap-3">
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="bg-transparent text-xs font-medium cursor-pointer focus:outline-none">
              <option value="USD">USD $</option>
              <option value="ETB">ETB Br</option>
              <option value="EUR">EUR €</option>
            </select>
            <span className="text-gray-300">|</span>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="bg-transparent text-xs font-medium cursor-pointer focus:outline-none">
              <option value="EN">English</option>
              <option value="AM">Amharic</option>
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-1 font-bold text-xl tracking-tight text-gray-900 hover:text-orange-500 transition-colors">
            Sheger<span className="text-orange-500">Store</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link key={l.name} href={l.href} className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors">
                {l.name}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {loggedIn ? (
              <>
                <Link href="/wishlist" aria-label="Favorites" className="relative p-2 rounded-lg text-gray-600 hover:text-pink-600 hover:bg-pink-50 transition-colors">
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link href="/cart" aria-label="Cart" className="relative p-2 rounded-lg text-gray-600 hover:text-orange-500 hover:bg-orange-50 transition-colors">
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <button aria-label="Notifications" className="p-2 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                  <Bell className="h-5 w-5" />
                </button>
                <div className="relative">
                  <button onClick={() => setUserMenuOpen((v) => !v)} className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-colors">
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 text-white text-xs font-bold flex items-center justify-center">
                      {(user?.first_name?.[0] || user?.username?.[0] || "U").toUpperCase()}
                    </span>
                    <span className="hidden sm:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
                      {user?.first_name || user?.username}
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.first_name} {user?.last_name}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.email || user?.phone_number}</p>
                      </div>
                      <Link href="/account" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <UserIcon className="h-4 w-4" /> My Account
                      </Link>
                      <Link href="/store/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <StoreIcon className="h-4 w-4" /> My Store
                      </Link>
                      <Link href="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <ShoppingCart className="h-4 w-4" /> My Orders
                      </Link>
                      <Link href="/store/create" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <StoreIcon className="h-4 w-4" /> Create Store
                      </Link>
                      <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
                  Sign in
                </Link>
                <Link href="/signup" className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors">
                  Create Account
                </Link>
              </>
            )}
            <button className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-50" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Menu">
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-1">
            {navLinks.map((l) => (
              <Link key={l.name} href={l.href} onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                {l.name}
              </Link>
            ))}
            {loggedIn ? (
              <>
                <Link href="/wishlist" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Favorites ({wishlistCount})</Link>
                <Link href="/cart" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cart ({cartCount})</Link>
                <Link href="/store/create" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Create Store</Link>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50">Sign Out</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Sign in</Link>
                <Link href="/signup" onClick={() => setIsMenuOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-orange-600 hover:bg-orange-50">Create Account</Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
