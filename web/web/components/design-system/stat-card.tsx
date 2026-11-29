"use client";

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactElement;
  trend?: { label: string; positive: boolean };
}

export const StatCard = ({
  label,
  value,
  subtitle,
  icon,
  trend,
}: StatCardProps) => {
  return (
    <div className="bg-surface border border-border-soft rounded-2xl p-6 shadow-soft">
      {icon && (
        <div className="w-8 h-8 rounded-lg bg-primaryLight flex items-center justify-center text-primary mb-4">
          {icon}
        </div>
      )}
      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-head-lg font-bold text-text-heading">{value}</span>
      </div>
      <p className="text-caption font-medium text-text-heading">{label}</p>
      {subtitle && (
        <p className="text-caption text-text-muted mt-0.5">{subtitle}</p>
      )}
      {trend && (
        <div className="mt-2 flex items-center gap-1 text-[10px] font-medium">
          <span className={trend.positive ? "text-green-600" : "text-red-600"}>
            {trend.positive ? "↑" : "↓"}
          </span>
          <span className="text-text-muted">{trend.label}</span>
        </div>
      )}
    </div>
  );
};
