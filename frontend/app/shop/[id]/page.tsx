"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { ShoppingCart, Share2, ArrowLeft, Check } from "lucide-react"

import { fetchProductById, formatPrice, type ShopProduct } from "@/lib/shop"
import ProductImageGallery from "@/components/shop/product-image-gallery"
import ProductDetailsInfo from "@/components/shop/product-details-info"

export default function ProductDetailsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const productId = pathname?.split("/").pop() || ""

  const [product, setProduct] = useState<ShopProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [addedToCart, setAddedToCart] = useState(false)
  const [shareCopied, setShareCopied] = useState(false)

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back()
    } else {
      router.push("/shop")
    }
  }

  const handleShare = async () => {
    if (!product) return
    const shareData = {
      title: product.name,
      text: product.description,
      url: window.location.href,
    }
    try {
      if ((navigator as any).share) {
        await (navigator as any).share(shareData)
        return
      }
      throw new Error("Web Share API not available")
    } catch {
      try {
        await navigator.clipboard.writeText(window.location.href)
        setShareCopied(true)
        setTimeout(() => setShareCopied(false), 2000)
      } catch {
        // clipboard fallback unavailable
      }
    }
  }

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true)
      setError("")
      try {
        const data = await fetchProductById(productId)
        setProduct(data)
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to load product details")
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      loadProduct()
    }
  }, [productId])

  const handleAddToCart = () => {
    if (!product) return
    const raw = localStorage.getItem("cart_items")
    const items = raw ? JSON.parse(raw) : []
    const existing = items.find((i: any) => i.id === product.id)
    if (existing) existing.quantity += 1
    else items.push({ ...product, quantity: 1 })
    localStorage.setItem("cart_items", JSON.stringify(items))
    window.dispatchEvent(new Event("cart-updated"))
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center py-20">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <ArrowLeft className="h-8 w-8 text-red-600" />
        </div>
        <h1 className="text-xl font-bold text-[#111827] mb-2">{error || "Product not found"}</h1>
        <p className="text-[#6b7280] mb-6">The product you are looking for does not exist.</p>
        <Link
          href="/shop"
          className="px-6 py-2 bg-[#d91b71] text-white rounded-xl font-medium hover:bg-[#b8135f] transition"
        >
          Back to Shop
        </Link>
      </div>
    )
  }

  const productImages = product.images ?? []
  const images =
    productImages.length > 0 ? productImages : product.image_url ? [product.image_url] : []

  return (
    <div className="min-h-screen bg-[#f3f4f8]">
      <nav className="bg-white border-b border-[#e5e7eb] px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Link
            href="/shop"
            className="text-[#6b7280] text-sm hover:text-[#d91b71] transition"
          >
            Shop
          </Link>
          <span className="text-[#e5e7eb]">/</span>
          <span className="text-sm font-medium text-[#111827]">{product.name}</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#6b7280] hover:text-[#d91b71] transition mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Shop
        </button>
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <ProductImageGallery product={product} />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <ProductDetailsInfo product={product} />

            <div className="bg-white rounded-2xl shadow-sm border border-[#e5e7eb] p-6 space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[#111827]">{formatPrice(product.price)}</span>
                <span className="text-sm font-medium text-[#6b7280]">ETB</span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={addedToCart}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#d91b71] px-4 py-4 text-white font-semibold transition hover:bg-[#b8135f] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {addedToCart ? "Added to Cart" : "Add to Cart"}
                </button>

                <button
                  onClick={handleShare}
                  className="p-4 rounded-xl border border-[#e5e7eb] text-[#6b7280] hover:text-[#d91b71] hover:border-[#d91b71] transition"
                  aria-label="Share product"
                >
                  {shareCopied ? (
                    <Check className="h-5 w-5 text-[#166534]" />
                  ) : (
                    <Share2 className="h-5 w-5" />
                  )}
                </button>
              </div>


            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-[#e5e7eb] p-6">
              <h2 className="text-lg font-bold text-[#111827] mb-4">You may also like</h2>
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
                {images.slice(0, 4).map((img, idx) => (
                  <div key={idx} className="aspect-square bg-[#f3f4f6] rounded-xl overflow-hidden border border-[#e5e7eb]">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}