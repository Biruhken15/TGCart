import { Check } from "lucide-react"

interface ShopFilterSidebarProps {
  categories: readonly string[]
  categoryCounts: Record<string, number>
  selectedCategory: string
  onCategoryChange: (category: string) => void
}

export function ShopFilterSidebar({
  categories,
  categoryCounts,
  selectedCategory,
  onCategoryChange,
}: ShopFilterSidebarProps) {
  return (
    <aside className="w-full max-w-[220px] rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm shadow-[#e2e8f0]/50">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#64748b]">Categories</p>
      </div>

      <div className="space-y-1">
        {categories.map((category) => {
          const selected = selectedCategory === category
          const count = categoryCounts[category] ?? 0

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left transition-all duration-200 group ${
                selected
                  ? "bg-[#d91b71]/10 border border-[#d91b71]/30 text-[#d91b71]"
                  : "border border-[#e2e8f0] text-[#111827] hover:bg-[#f8fafc] hover:border-[#d91b71]/20 hover:text-[#111827]"
              }`}
            >
              <span className="flex items-center gap-3">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-lg transition-all duration-200 ${
                    selected
                      ? "bg-[#d91b71] border-[#d91b71] text-white"
                      : "border border-[#e2e8f0] bg-white"
                  }`}
                >
                  {selected && <Check className="h-3 w-3" />}
                </span>
                <span className="text-sm font-medium">{category}</span>
              </span>
              <span className="text-xs text-[#64748b] hidden sm:inline">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-[#e2e8f0] hidden sm:block">
        <div className="flex items-center gap-2 text-xs text-[#64748b]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d91b71]" />
          <span>Categories</span>
        </div>
      </div>
    </aside>
  )
}
