import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  accentClassName: string;
  valueClassName?: string;
}

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  accentClassName,
  valueClassName = "text-slate-900",
}: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className={`mt-2 text-3xl font-bold tracking-tight ${valueClassName}`}>{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${accentClassName}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="text-xs font-medium text-slate-400">{detail}</p>
    </div>
  );
}
