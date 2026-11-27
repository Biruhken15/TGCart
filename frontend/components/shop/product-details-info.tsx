"use client"

import { useState } from "react"

import { Truck, ShieldCheck, RefreshCw, ShoppingCart, Timer, Share2, Heart } from "lucide-react"
import { formatPrice, type ShopProduct } from "@/lib/shop"

interface ProductDetailsInfoProps {
  product: ShopProduct
}

export default function ProductDetailsInfo({ product }: ProductDetailsInfoProps) {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const productImages = product.images ?? []
  const images =
    productImages.length > 0 ? productImages : product.image_url ? [product.image_url] : []
  const comparePrice = (product.price * 1.3).toFixed(2)
  const hasDiscount = product.price < parseFloat(comparePrice)

  return (
    <div className="lg:w-1/2 space-y-6">
      {/* Category badge + Rating */}
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#d91b71]/10 border border-[#d91b71]/20 text-[#d91b71] text-xs font-semibold uppercase tracking-wider">
          {product.category}
        </span>
        <div className="flex items-center gap-1 text-[#d91b71] text-sm font-medium">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className="text-xs">
              ★
            </span>
          ))}
          <span className="ml-1 text-xs font-medium text-[#475569]">({product.reviews} reviews)</span>
        </div>
      </div>

      <h1 className="text-3xl font-bold text-[#111827] leading-tight mb-1">{product.name}</h1>

      <p className="text-sm text-[#64748b]">{product.store_name} • {product.category}</p>

      {/* Price section */}
      <div className="flex items-baseline gap-3 mb-1">
        <span className="text-4xl font-bold text-[#111827]">{formatPrice(product.price)}</span>
        {hasDiscount && (
          <span className="text-lg font-medium text-[#6b7280] line-through">
            {formatPrice(parseFloat(comparePrice))}
          </span>
        )}
        <span className="text-xs font-bold text-[#166534] bg-[#dcfce7]/50 px-2 py-0.5 rounded">
          Save {formatPrice(parseFloat(comparePrice) - product.price)}
        </span>
      </div>

      {/* Store Information */}
      <div className="bg-[#f8fafc] rounded-2xl p-5 border border-[#e2e8f0]/50 shadow-sm">
        <div className="flex items-center gap-3.5 mb-3">
          <div className="w-12 h-12 rounded-full bg-[#e2e8f0] overflow-hidden flex-shrink-0">
            {product.store_logo_url ? (
              <img src={product.store_logo_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#64748b] text-sm font-semibold">
                {(product.store_name?.[0] || "S").toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <p className="font-semibold text-[#111827]">{product.store_name}</p>
            <p className="text-xs text-[#64748b]">{product.store_category} • Verified</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#64748b]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-[#166534]" />
            Approved Store
          </span>
        </div>
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-[#e2e8f0] shadow-sm">
          <Truck className="h-4 w-4 text-[#d91b71]" />
          <div>
            <p className="text-xs text-[#475569] font-medium">Free Delivery</p>
            <p className="text-[10px] text-[#64748b]">On orders over 500 ETB</p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-[#e2e8f0] shadow-sm">
          <RefreshCw className="h-4 w-4 text-[#d91b71]" />
          <div>
            <p className="text-xs text-[#475569] font-medium">Easy Returns</p>
            <p className="text-[10px] text-[#64748b]">30-day return policy</p>
          </div>
        </div>
      </div>

      {/* Quantity selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-[#111827]">Quantity</span>
          <div className="flex items-center overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-sm">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-10 h-10 flex items-center justify-center text-[#475569] hover:bg-[#f8fafc] transition-colors border-r border-[#e2e8f0]"
            >
              −
            </button>
            <span className="w-10 h-10 flex items-center justify-center text-sm font-medium text-[#111827]">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-10 h-10 flex items-center justify-center text-[#475569] hover:bg-[#f8fafc] transition-colors border-l border-[#e2e8f0]"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="pt-2">
        <h2 className="text-lg font-semibold text-[#111827] mb-3 flex items-center gap-2">
          <span className="h-1 w-1 bg-[#d91b71] rounded-full"></span>
          Product Description
        </h2>
        <p
          className="text-[#4b5563] leading-relaxed text-sm"
          style={{
            display: isDescriptionExpanded ? "block" : "-webkit-box",
            WebkitLineClamp: isDescriptionExpanded ? undefined : 4,
            WebkitBoxOrient: isDescriptionExpanded ? undefined : "vertical",
            overflow: isDescriptionExpanded ? undefined : "hidden",
          }}
        >
          {product.description}
        </p>
        {product.description.length > 100 && (
          <button
            onClick={() => setIsDescriptionExpanded((prev) => !prev)}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#d91b71] hover:text-[#c81565] transition-colors"
          >
            {isDescriptionExpanded ? "Show less" : "Show more"}
            <span className={`transition-transform duration-200 ${isDescriptionExpanded ? "rotate-180" : ""}`}>
              ▾
            </span>
          </button>
        )}
      </div>

      {/* Product Meta */}
      <div className="grid grid-cols-2 gap-4 bg-[#f8fafc] rounded-2xl p-4 border border-[#e2e8f0]/50 shadow-sm">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-[#64748b] uppercase tracking-wider font-medium">Status</span>
          <span className="text-sm font-medium text-[#111827] capitalize">{product.status}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-[#64748b] uppercase tracking-wider font-medium">Images</span>
          <span className="text-sm font-medium text-[#111827]">{images.length} image{images.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-[#64748b] uppercase tracking-wider font-medium">Audience</span>
          <span className="text-sm font-medium text-[#111827] capitalize">{product.target_audience}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-[#64748b] uppercase tracking-wider font-medium">SKU</span>
          <span className="text-sm font-medium text-[#111827]">{product.id}</span>
        </div>
      </div>

      {/* Premium Add to Cart section */}
      <div className="space-y-3 pt-2">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#d91b71] px-6 py-4 text-base font-semibold text-white shadow-[0_4px_6px_rgba(217,27,113,0.3)] transition-all duration-200 hover:bg-[#c81565] hover:shadow-[0_6px_12px_rgba(217,27,113,0.4)] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="h-5 w-5" />
          Add to Cart
        </button>
        <button
          type="button"
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#e2e8f0] bg-white px-6 py-4 text-base font-semibold text-[#111827] shadow-sm transition-all hover:border-[#d91b71] hover:text-[#d91b71] hover:shadow-md"
        >
          <Timer className="h-5 w-5" />
          Buy Now
        </button>
      </div>

      {/* Wishlist & Share */}
      <div className="flex gap-3 pt-4 border-t border-[#e2e8f0]">
        <button
          type="button"
          className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-transparent bg-[#f8fafc] px-4 py-3 text-sm font-medium text-[#64748b] transition-all hover:border-[#d91b71]/40 hover:text-[#d91b71] hover:bg-[#fff1f6]"
          aria-label="Add to wishlist"
        >
          <Heart className="h-4 w-4" />
          Save for later
        </button>
        <button
          type="button"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 text-[#64748b] transition-all hover:border-[#d91b71] hover:text-[#d91b71] hover:shadow-sm"
          aria-label="Share product"
        >
          <Share2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
