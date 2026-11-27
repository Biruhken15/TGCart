import { Search, X } from "lucide-react"
import { useShopFilters } from "@/lib/shop/useShopFilters"

interface SearchInputProps {
  placeholder?: string
  className?: string
  "aria-label"?: string
}

/**
 * Full-width search input that drives the product search filter.
 *
 * The input value is bound to the URL query param `search`. Because the
 * filter state is kept in `useShopFilters`, the search is shareable via link.
 * The actual product fetch is debounced in the shop page so every keystroke
 * does not trigger an API call.
 */
export function SearchInput({
  placeholder = "Search products...",
  className = "",
  "aria-label": ariaLabel,
}: SearchInputProps) {
  const { searchQuery, setSearchQuery } = useShopFilters()

  return (
    <div className={`relative w-full ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748b]" />
      <input
        type="text"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? "Search products"}
        className="w-full rounded-xl border border-[#e2e8f0] bg-white py-2.5 pl-10 pr-10 text-sm text-[#111827] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#d91b71]/30 focus:border-[#d91b71]"
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => setSearchQuery("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#d91b71]"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
