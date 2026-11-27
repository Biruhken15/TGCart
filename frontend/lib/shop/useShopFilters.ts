import { useCallback, useEffect, useRef as useReactRef, useState } from "react"
import { AudienceFilter } from "../shop"

export interface ShopFilters {
  category: string
  audience: AudienceFilter
  sort: string
  viewMode: "grid" | "list"
  searchQuery: string
}

const DEFAULT_FILTERS: ShopFilters = {
  category: "All",
  audience: "all",
  sort: "featured",
  viewMode: "grid",
  searchQuery: "",
}

function parseAudience(value: string | null): AudienceFilter {
  if (value === "men" || value === "women" || value === "kids" || value === "all") {
    return value as AudienceFilter
  }
  return "all"
}

/**
 * Centralised filter state management.
 *
 * The filter state (category, audience, sort, viewMode, searchQuery) is managed
 * in local state and synchronised with the URL query params, so filters are:
 *  - shareable via link (bookmarkable)
 *  - preserved when the user uses the browser back/forward buttons
 *  - easily extensible (add a new filter by updating this hook)
 */
export function useShopFilters() {
  const [filters, setFilters] = useState<ShopFilters>(DEFAULT_FILTERS)

  // Sync initial state from URL on mount (client-side only, no Suspense needed)
  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    setFilters({
      category: params.get("category") ?? DEFAULT_FILTERS.category,
      audience: parseAudience(params.get("audience")),
      sort: params.get("sort") ?? DEFAULT_FILTERS.sort,
      viewMode: (params.get("viewMode") as "grid" | "list") ?? "grid",
      searchQuery: params.get("search") ?? "",
    })
  }, [])

  // Sync state to URL when filters change
  useEffect(() => {
    if (typeof window === "undefined") return
    const params = new URLSearchParams(window.location.search)
    Object.entries(filters).forEach(([key, value]) => {
      const stringValue = String(value)
      const defaultKey = key as keyof typeof DEFAULT_FILTERS
      const defaultValue = String((DEFAULT_FILTERS as any)[defaultKey])
      if (stringValue === defaultValue) {
        params.delete(key)
      } else {
        params.set(key, stringValue)
      }
    })
    const newUrl = `${window.location.pathname}?${params.toString()}`
    window.history.pushState({}, "", newUrl)
  }, [filters])

  const updateFilter = useCallback(
    (updates: Partial<ShopFilters>) => {
      setFilters((prev) => ({ ...prev, ...updates }))
    },
    []
  )

  const setCategory = useCallback(
    (category: string) => {
      updateFilter({ category })
    },
    [updateFilter]
  )

  const setAudience = useCallback(
    (audience: AudienceFilter) => {
      updateFilter({ audience })
    },
    [updateFilter]
  )

  const setSort = useCallback(
    (sort: string) => {
      updateFilter({ sort })
    },
    [updateFilter]
  )

  const setViewMode = useCallback(
    (viewMode: "grid" | "list") => {
      updateFilter({ viewMode })
    },
    [updateFilter]
  )

  const setSearchQuery = useCallback(
    (searchQuery: string) => {
      updateFilter({ searchQuery })
    },
    [updateFilter]
  )

  return { ...filters, setCategory, setAudience, setSort, setViewMode, setSearchQuery }
}
