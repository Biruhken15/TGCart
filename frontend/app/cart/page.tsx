"use client"
import { useEffect, useState } from "react"
import { formatPrice } from "@/lib/shop"
import { X } from "lucide-react"

export default function CartPage() {
  const [items, setItems] = useState<any[]>([])
  const load = () => {
    const raw = localStorage.getItem("cart_items")
    setItems(raw ? JSON.parse(raw) : [])
  }
  useEffect(load, [])
  const changeQty = (id: any, delta: number) => {
    const next = items.map((i) => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)
    localStorage.setItem("cart_items", JSON.stringify(next))
    setItems(next)
    window.dispatchEvent(new Event("cart-updated"))
  }
  const remove = (id: any) => {
    const next = items.filter((i) => i.id !== id)
    localStorage.setItem("cart_items", JSON.stringify(next))
    setItems(next)
    window.dispatchEvent(new Event("cart-updated"))
  }
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)

  return (
    <div className="min-h-screen bg-[#f3f4f8] px-4 py-8">
      <div className="mx-auto max-w-[1180px]">
        <h1 className="text-2xl font-bold mb-6">My Cart</h1>
        {items.length === 0 ? <p>Cart is empty.</p> : (
          <>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {items.map((i) => (
                <div key={i.id} className="relative rounded-xl border bg-white p-2">
                  <button onClick={() => remove(i.id)} className="absolute top-1 right-1 z-10 rounded-full bg-red-50 p-1 text-red-600 hover:bg-red-600 hover:text-white" aria-label="Remove">
                    <X className="h-4 w-4" />
                  </button>
                  <img src={i.image_url} alt={i.name} className="h-24 w-full object-contain" />
                  <h3 className="mt-1 text-sm font-semibold line-clamp-1">{i.name}</h3>
                  <p className="text-xs">{formatPrice(i.price)} x {i.quantity}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button onClick={() => changeQty(i.id, -1)} className="h-7 w-7 rounded border">-</button>
                    <span className="text-sm">{i.quantity}</span>
                    <button onClick={() => changeQty(i.id, 1)} className="h-7 w-7 rounded border">+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 text-xl font-bold">Total: {formatPrice(total)}</div>
            <button className="mt-4 rounded-xl bg-[#d91b71] px-6 py-2 text-white font-semibold">Proceed to Checkout</button>
          </>
        )}
      </div>
    </div>
  )
}
