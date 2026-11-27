import { ArrowUpRight, Clock3, ShieldCheck } from "lucide-react";

export type MerchantRow = {
  name: string;
  category: string;
  status: "pending" | "approved" | "review";
  location: string;
};

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  review: "bg-violet-100 text-violet-700",
  approved: "bg-emerald-100 text-emerald-700",
} as const;

const statusLabel = {
  pending: "Pending",
  review: "Review",
  approved: "Approved",
} as const;

export function MerchantTable({ merchants }: { merchants: MerchantRow[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Recent merchants</h3>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#d91b71] px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#c71565]">
          View all
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            <tr>
              <th className="px-5 py-3">Store</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {merchants.map((merchant) => (
              <tr key={merchant.name} className="text-sm text-slate-700">
                <td className="px-5 py-4 font-medium text-slate-900">{merchant.name}</td>
                <td className="px-5 py-4">{merchant.category}</td>
                <td className="px-5 py-4">{merchant.location}</td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[merchant.status]}`}
                  >
                    {merchant.status === "pending" ? <Clock3 className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                    {statusLabel[merchant.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
