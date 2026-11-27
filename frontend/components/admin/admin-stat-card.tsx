import type { LucideIcon } from "lucide-react";

interface AdminStatCardProps {
  title: string;
  value: number | string;
  subtitle: string;
  tone: "pink" | "blue" | "green" | "amber" | "slate";
  Icon: LucideIcon;
}

const tones = {
  pink: "bg-[#fff0f7] text-[#d91b71]",
  blue: "bg-[#edf6ff] text-[#2563eb]",
  green: "bg-[#edfdf4] text-[#16a34a]",
  amber: "bg-[#fff7ed] text-[#d97706]",
  slate: "bg-[#f1f5f9] text-[#334155]",
};

export function AdminStatCard({ title, value, subtitle, tone, Icon }: AdminStatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
