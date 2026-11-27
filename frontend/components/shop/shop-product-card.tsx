"use client"

import { useState, useEffect } from "react"
import { Heart, ShoppingCart, Truck } from "lucide-react"

import { formatPrice, type ShopProduct } from "@/lib/shop"
import { useRouter } from "next/navigation"

interface ShopProductCardProps {
  product: ShopProduct
}

export function ShopProductCard({ product }: ShopProductCardProps) {
  const router = useRouter()
  const image = product.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80"
  const [wishlisted, setWishlisted] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const raw = localStorage.getItem("wishlist_items")
    const items = raw ? JSON.parse(raw) : []
    setWishlisted(!!items.find((i: any) => i.id === product.id))
  }, [product.id])

  const toggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation()
    const raw = localStorage.getItem("wishlist_items")
    const items = raw ? JSON.parse(raw) : []
    const idx = items.findIndex((i: any) => i.id === product.id)
    if (idx >= 0) { items.splice(idx, 1); setWishlisted(false) }
    else { items.push(product); setWishlisted(true) }
    localStorage.setItem("wishlist_items", JSON.stringify(items))
    window.dispatchEvent(new Event("wishlist-updated"))
  }

  const addToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    const raw = localStorage.getItem("cart_items")
    const items = raw ? JSON.parse(raw) : []
    const existing = items.find((i: any) => i.id === product.id)
    if (existing) existing.quantity += 1
    else items.push({ ...product, quantity: 1 })
    localStorage.setItem("cart_items", JSON.stringify(items))
    window.dispatchEvent(new Event("cart-updated"))
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-sm shadow-[#e2e8f0]/40 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-[#d91b71]/8 cursor-pointer"
      style={{ width: "200px", height: "320px" }}
      onClick={() => router.push(`/shop/${product.id}`)}
    >
      <div className="relative overflow-hidden bg-[#f3f4f8]">
        <img
          src={image}
          alt={product.name}
          className="h-24 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-black/3" />

        <button
          type="button"
          aria-label="Add to wishlist"
          onClick={toggleWishlist}
          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 shadow-sm transition hover:scale-110 hover:bg-white"
        >
          <Heart
            className={`h-3.5 w-3.5 transition-all duration-200 ${
              wishlisted ? "fill-[#d91b71] text-[#d91b71] scale-110" : "text-[#64748b] hover:text-[#d91b71]"
            }`}
          />
        </button>

        <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-white/85 px-2 py-0.5 shadow-sm backdrop-blur-sm">
          <span className="text-xs font-medium text-[#64748b]">({product.reviews})</span>
        </div>
      </div>

      <div className="flex flex-[1] flex-col p-2 gap-1.5">
        <h3 className="line-clamp-2 text-[11px] font-semibold leading-tight text-[#111827] transition-colors hover:text-[#d91b71]">
          {product.name}
        </h3>

        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-[#111827]">{formatPrice(product.price)}</span>
        </div>

        <div className="flex items-center gap-1 text-[10px] font-medium text-[#64748b]">
          <Truck className="h-2.5 w-2.5" />
          <span>Delivery Available</span>
        </div>

        <button
          type="button"
          onClick={addToCart}
          className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-md bg-[#d91b71] px-2 py-1.5 text-[11px] font-semibold text-white transition-all duration-200 hover:bg-[#c81565] active:scale-[0.97] disabled:opacity-60"
        >
          <ShoppingCart className="h-3 w-3" />
          {added ? "Added" : "Add"}
        </button>
      </div>
    </article>
  )
}