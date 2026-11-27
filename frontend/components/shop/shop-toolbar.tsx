import { LayoutGrid, Rows3 } from "lucide-react"
import { ShopFilters } from "@/lib/shop/useShopFilters"

interface ShopToolbarProps {
  filters: ShopFilters
  categories: readonly string[]
  onFilterChange: (updates: Partial<ShopFilters>) => void
}

export function ShopToolbar({
  filters,
  categories,
  onFilterChange,
}: ShopToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <select
          aria-label="Filter products by category"
          value={filters.category}
          onChange={(event) => onFilterChange({ category: event.target.value })}
          className="w-full min-w-[140px] appearance-none rounded-xl border border-[#e2e8f0] bg-white px-4 py-2.5 pr-8 text-sm text-[#111827] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#d91b71]/30 focus:border-[#d91b71]"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <select
          aria-label="Sort by featured"
          value={filters.sort}
          onChange={(event) => onFilterChange({ sort: event.target.value })}
          className="w-full min-w-[120px] appearance-none rounded-xl border border-[#e2e8f0] bg-white px-4 py-2.5 pr-8 text-sm text-[#111827] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#d91b71]/30 focus:border-[#d91b71]"
        >
          <option value="featured">Featured</option>
          <option value="rating">Top Rated</option>
        </select>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
          <svg
            className="h-4 w-4 text-[#9ca3af]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </span>
      </div>

      <div className="relative">
        <select
          aria-label="Sort by cost"
          value={filters.sort}
          onChange={(event) => onFilterChange({ sort: event.target.value })}
          className="w-full min-w-[140px] appearance-none rounded-xl border border-[#e2e8f0] bg-white px-4 py-2.5 pr-8 text-sm text-[#111827] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#d91b71]/30 focus:border-[#d91b71]"
        >
          <option value="price-low">Cost: Low to High</option>
          <option value="price-high">Cost: High to Low</option>
        </select>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
          <svg
            className="h-4 w-4 text-[#9ca3af]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </span>
      </div>
      <div className="flex items-center gap-1.5 rounded-xl border border-[#e2e8f0] bg-white p-1 shadow-sm">
        <button
          type="button"
          onClick={() => onFilterChange({ viewMode: "grid" })}
          className={`flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-200 ${
            filters.viewMode === "grid"
              ? "bg-[#f3f4f8] text-[#d91b71] shadow-sm"
              : "text-[#64748b] hover:text-[#d91b71]"
          }`}
          aria-label="Grid view"
        >
          <LayoutGrid className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onFilterChange({ viewMode: "list" })}
          className={`flex h-10 w-10 items-center justify-center rounded-lg transition-all duration-200 ${
            filters.viewMode === "list"
              ? "bg-[#f3f4f8] text-[#d91b71] shadow-sm"
              : "text-[#64748b] hover:text-[#d91b71]"
          }`}
          aria-label="List view"
        >
          <Rows3 className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}