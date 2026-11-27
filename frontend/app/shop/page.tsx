"use client"

export const dynamic = "force-dynamic"

import { useEffect, useMemo, useState } from "react"
import { ArrowRight, Check, Sparkles } from "lucide-react"
import { ShopProductCard } from "@/components/shop/shop-product-card"
import { ShopToolbar } from "@/components/shop/shop-toolbar"
import { SearchInput } from "@/components/shop/SearchInput"
import {
  fetchShopCategories,
  fetchShopProducts,
  shopCategories,
  type AudienceFilter,
  type ShopCategory,
  type ShopProduct,
} from "@/lib/shop"
import { useShopFilters, type ShopFilters } from "@/lib/shop/useShopFilters"
import { useDebouncedValue } from "@/lib/shop/useDebouncedValue"

export default function ShopPage() {
  const {
    category,
    audience,
    sort,
    viewMode,
    searchQuery,
    setCategory,
    setAudience,
    setSort,
    setViewMode,
    setSearchQuery,
  } = useShopFilters()

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300)

  const [products, setProducts] = useState<ShopProduct[]>([])
  const [categories, setCategories] = useState<ShopCategory[]>(() =>
    shopCategories.map((category) => ({ label: category, value: category }))
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null)

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true)
      setError("")
      try {
        const result = await fetchShopProducts({
          category: category !== "All" ? category : undefined,
          audience: audience !== "all" ? audience : undefined,
          sort: sort !== "featured" ? sort : undefined,
          search: searchQuery || undefined,
          page: 1,
        })
        setProducts(result.items)
      } catch {
        setError("Unable to load products right now. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [category, audience, sort, debouncedSearchQuery])

  useEffect(() => {
    fetchShopCategories().then((fetched) => {
      if (fetched.length > 0) setCategories(fetched)
    }).catch(() => {})
  }, [])

  const filteredProducts = useMemo(() => {
    if (category === "All") return products
    return products.filter((product) => product.category === category)
  }, [products, category])

  const handleFilterChange = (updates: Partial<ShopFilters>) => {
    Object.entries(updates).forEach(([key, value]) => {
      switch (key) {
        case "category":
          setCategory(value as string)
          break
        case "audience":
          setAudience(value as AudienceFilter)
          break
        case "sort":
          setSort(value as string)
          break
        case "viewMode":
          setViewMode(value as "grid" | "list")
          break
      }
    })
  }

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 2500)
  }


  return (
    <div className="min-h-screen bg-[#f3f4f8] px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-[1100px]">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d91b71] to-[#c81565] text-white shadow-lg shadow-[#d91b71]/25">
            <ArrowRight className="h-5 w-5 rotate-180" />
          </div>
        </div>

        <SearchInput placeholder="Search products..." className="w-full" />

        <div className="mt-6 relative rounded-3xl bg-gradient-to-br from-[#d91b71] via-[#e8207c] to-[#f02288] p-6 sm:p-10 lg:p-12 overflow-hidden shadow-xl shadow-[#d91b71]/15">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,27,113,0.15),transparent_50%)] pointer-events-none" />
          <div className="relative">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Discover Your Style
            </h1>
            <p className="mt-2 text-white/80 text-sm sm:text-base max-w-xl">
              Shop our curated collection of premium products across all categories.
              <span className="block sm:inline mt-1">Find exactly what you need with our smart filters.</span>
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ShopToolbar
            filters={{ category, audience, sort, viewMode, searchQuery }}
            categories={["All", ...categories.map((c) => c.value)]}
            onFilterChange={handleFilterChange}
          />
          <div className="ml-auto flex items-center gap-2 text-sm text-[#64748b]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#166534]" />
              {filteredProducts.length} products
            </span>
          </div>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-3 shadow-sm">
                <div className="aspect-square bg-[#f3f4f8] rounded-2xl animate-pulse" />
                <div className="space-y-3 p-3">
                  <div className="h-4 w-3/4 rounded bg-[#f3f4f8] animate-pulse" />
                  <div className="h-4 w-1/2 rounded bg-[#f3f4f8] animate-pulse" />
                  <div className="h-6 w-full rounded bg-[#f3f4f8] animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L4.086 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-[#111827] mb-2">Something went wrong</h3>
            <p className="text-sm text-[#64748b] mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 rounded-xl bg-[#d91b71] text-white text-sm font-semibold hover:bg-[#c81565] transition-colors"
            >
              Try again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#e2e8f0] bg-white p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[#f8fafc] flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-[#d91b71]" />
            </div>
            <h3 className="text-lg font-bold text-[#111827] mb-2">No products found</h3>
            <p className="text-sm text-[#64748b] max-w-md mb-6">
              Try adjusting your filters or search for something else.
            </p>
            <button
              onClick={() => {
                setCategory("All")
                setAudience("all")
                setSort("featured")
                setSearchQuery("")
              }}
              className="px-5 py-2.5 rounded-xl bg-[#d91b71] text-white text-sm font-semibold hover:bg-[#c81565] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => (
              <ShopProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-[slideIn_0.3s_ease-out]">
          <div className="flex items-center gap-3 rounded-2xl px-5 py-3 shadow-2xl bg-[#d91b71] text-white">
            {toast.type === "success" ? (
              <Check className="h-4 w-4" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  )
}