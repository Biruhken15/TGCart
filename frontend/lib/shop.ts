import { api } from "@/lib/api"

export type AudienceFilter = "all" | "men" | "women" | "kids"

export interface ShopProduct {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  images?: string[]
  store_logo_url?: string
  store_category?: string
  category: string
  store_name: string
  target_audience: string
  rating: number
  reviews: number
  badge?: string
  status: string
  created_at?: string
}

export interface PaginatedShopResponse {
  items: ShopProduct[]
  total: number
  page: number
  page_size: number
  total_pages: number
  has_next: boolean
  has_prev: boolean
}

export const shopCategories = [
  "All",
  "Electronics",
  "Fashion",
  "Home & Garden",
  "Beauty",
  "Sports",
  "Grocery",
  "Books",
  "Office",
] as const

export const categoryCounts: Record<string, number> = {
  All: 120,
  Electronics: 28,
  Fashion: 22,
  "Home & Garden": 16,
  Beauty: 12,
  Sports: 18,
  Grocery: 10,
  Books: 9,
  Office: 5,
}

const fallbackProducts: ShopProduct[] = [
  {
    id: "1",
    name: "HP Pavilion 15",
    description: "Lightweight performance laptop for work and play.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "Nova Tech",
    target_audience: "men",
    rating: 4.8,
    reviews: 150,
    badge: "Hot",
    status: "active",
  },
  {
    id: "2",
    name: "Men Casual Shoes",
    description: "Everyday comfort with a clean streetwear silhouette.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    category: "Fashion",
    store_name: "Stride Lab",
    target_audience: "men",
    rating: 4.7,
    reviews: 130,
    status: "active",
  },
  {
    id: "3",
    name: "COWIN E7 Active",
    description: "Wireless audio with deep bass and all-day comfort.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "Audio Peak",
    target_audience: "women",
    rating: 4.9,
    reviews: 200,
    status: "active",
  },
  {
    id: "4",
    name: "Xiaomi Note 7 Pro",
    description: "Premium display and camera quality with everyday performance.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "SmartByte",
    target_audience: "women",
    rating: 4.8,
    reviews: 160,
    status: "active",
  },
  {
    id: "5",
    name: "iPhone 11 Pro",
    description: "Sleek design, camera excellence, and reliable battery life.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "Tech Valley",
    target_audience: "men",
    rating: 5,
    reviews: 220,
    status: "active",
  },
  {
    id: "6",
    name: "HP Omen 13",
    description: "Portable gaming machine built for speed and precision.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "GameSphere",
    target_audience: "kids",
    rating: 4.7,
    reviews: 120,
    status: "active",
  },
  {
    id: "7",
    name: "Women High Shoes",
    description: "Elegant comfort from everyday errands to night outings.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80",
    category: "Fashion",
    store_name: "Velvet Lane",
    target_audience: "women",
    rating: 4.8,
    reviews: 175,
    status: "active",
  },
  {
    id: "8",
    name: "Bose Headphone",
    description: "Noise-canceling sound tuned for focus and travel.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "Echo Audio",
    target_audience: "kids",
    rating: 4.9,
    reviews: 210,
    status: "active",
  },
  {
    id: "9",
    name: "iPhone 12 Pro XR",
    description: "Balanced flagship performance and portable form factor.",
    price: 45,
    image_url: "https://images.unsplash.com/photo-1671100019057-977f16bd5a95?auto=format&fit=crop&w=900&q=80",
    category: "Electronics",
    store_name: "Signal One",
    target_audience: "all",
    rating: 4.8,
    reviews: 196,
    status: "active",
  },
]

const normalizeAudience = (value?: string | null): string => {
  const normalized = (value ?? "all").toLowerCase()
  if (normalized.includes("women") || normalized.includes("female")) return "women"
  if (normalized.includes("men") || normalized.includes("male")) return "men"
  if (normalized.includes("kid") || normalized.includes("child")) return "kids"
  return "all"
}

const normalizeProduct = (product: any): ShopProduct => {
  const fallbackImage =
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80"
  const rawImages = product.image_url
    ? String(product.image_url)
        .split(",")
        .map((u) => u.trim())
        .filter(Boolean)
    : []
  const firstImage = rawImages.length > 0 ? rawImages[0] : fallbackImage

  return {
    id: String(product.id ?? product._id ?? Math.random()),
    name: product.name ?? "SmartStore Product",
    description: product.description ?? "Premium product from SmartStore.",
    price: Number(product.price ?? 45),
    image_url: firstImage,
    images: rawImages,
    category: product.store_category ?? product.category ?? "Electronics",
    store_name: product.store_name ?? "SmartStore",
    target_audience: normalizeAudience(product.target_audience ?? product.audience),
    rating: Number(product.rating ?? 4.8),
    reviews: Number(product.reviews ?? 150),
    badge: product.badge,
    status: product.status ?? "active",
    created_at: product.created_at,
  }
}

const sortProducts = (products: ShopProduct[], sort?: string) => {
  if (sort === "price-low") {
    return [...products].sort((a, b) => a.price - b.price)
  }

  if (sort === "price-high") {
    return [...products].sort((a, b) => b.price - a.price)
  }

  if (sort === "rating") {
    return [...products].sort((a, b) => b.rating - a.rating)
  }

  return products
}

export async function fetchShopProducts(params?: {
  category?: string
  audience?: AudienceFilter
  sort?: string
  search?: string
  page?: number
  page_size?: number
}): Promise<PaginatedShopResponse> {
  try {
    const { data } = await api.get("/api/v1/products", {
      params: {
        category: params?.category && params.category !== "All" ? params.category : undefined,
        audience: params?.audience && params?.audience !== "all" ? params.audience : undefined,
        sort: params?.sort,
        search: params?.search,
        page: params?.page ?? 1,
        page_size: params?.page_size ?? 10,
      },
    })

    if (data && data.items && Array.isArray(data.items)) {
      const products = sortProducts(data.items.map(normalizeProduct), params?.sort)
      return {
        items: products,
        total: data.total ?? products.length,
        page: data.page ?? 1,
        page_size: data.page_size ?? 10,
        total_pages: data.total_pages ?? 1,
        has_next: data.has_next ?? false,
        has_prev: data.has_prev ?? false,
      }
    }
  } catch {
    // Fallback to empty paginated response on error
  }

  return {
    items: [],
    total: 0,
    page: params?.page ?? 1,
    page_size: params?.page_size ?? 10,
    total_pages: 0,
    has_next: false,
    has_prev: false,
  }
}

export interface ShopCategory {
  label: string
  value: string
  count?: number
}

export async function fetchShopCategories(): Promise<ShopCategory[]> {
  try {
    const { data } = await api.get<ShopCategory[]>("/api/v1/products/categories")
    if (Array.isArray(data) && data.length > 0) return data
  } catch {
    // Fall back to hardcoded categories when the API is unreachable or empty.
  }
  return shopCategories.map((category) => ({ label: category, value: category }))
}

export async function fetchProductById(id: string): Promise<ShopProduct> {
  const { data } = await api.get(`/api/v1/products/${id}`)
  return normalizeProduct(data)
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    minimumFractionDigits: 2,
  }).format(value)
}
