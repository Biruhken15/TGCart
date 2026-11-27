"use client"
import { useEffect, useState } from "react"
import { Heart, ShoppingCart } from "lucide-react"
import { formatPrice } from "@/lib/shop"

export default function WishlistPage() {
  const [items, setItems] = useState<any[]>([])
  const load = () => {
    const raw = localStorage.getItem("wishlist_items")
    setItems(raw ? JSON.parse(raw) : [])
  }
  useEffect(load, [])
  const remove = (id: any) => {
    const next = items.filter((i) => i.id !== id)
    localStorage.setItem("wishlist_items", JSON.stringify(next))
    setItems(next)
    window.dispatchEvent(new Event("wishlist-updated"))
  }
  const addToCart = (p: any) => {
    const raw = localStorage.getItem("cart_items")
    const cart = raw ? JSON.parse(raw) : []
    const existing = cart.find((i: any) => i.id === p.id)
    if (existing) existing.quantity += 1
    else cart.push({ ...p, quantity: 1 })
    localStorage.setItem("cart_items", JSON.stringify(cart))
    window.dispatchEvent(new Event("cart-updated"))
  }
  return (
    <div className="min-h-screen bg-[#f3f4f8] px-4 py-8">
      <div className="mx-auto max-w-[1180px]">
        <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>
        {items.length === 0 ? <p>No items yet.</p> : (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((p) => (
              <div key={p.id} className="rounded-xl border bg-white p-2">
                <div className="relative">
                  <img src={p.image_url} alt={p.name} className="h-24 w-full object-contain" />
                  <button onClick={() => remove(p.id)} className="absolute right-2 top-2">
                    <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                  </button>
                </div>
                <h3 className="mt-1 text-sm font-semibold line-clamp-1">{p.name}</h3>
                <p className="text-xs">{formatPrice(p.price)}</p>
                 <button onClick={() => addToCart(p)} className="mt-1 flex w-full items-center justify-center gap-2 rounded-md bg-[#f7d7e6] px-4 py-2 text-sm font-semibold text-[#d91b71] transition hover:bg-[#d91b71] hover:text-white">
                   <ShoppingCart className="h-4 w-4" />
                   Add to Cart
                 </button>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}