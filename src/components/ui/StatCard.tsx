import { type ReactNode } from 'react';
import { type LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  trend?: { value: string; up: boolean };
  loading?: boolean;
}

export default function StatCard({ label, value, icon: Icon, color = 'primary', trend, loading }: StatCardProps) {
  const colorMap: Record<string, string> = {
    primary: 'bg-primary-50 dark:bg-primary-700/20 text-primary-600 dark:text-primary-400',
    success: 'bg-success-50 dark:bg-success-700/20 text-success-600 dark:text-success-400',
    warning: 'bg-warning-50 dark:bg-warning-700/20 text-warning-600 dark:text-warning-400',
    accent: 'bg-accent-50 dark:bg-accent-700/20 text-accent-600 dark:text-accent-400',
    error: 'bg-error-50 dark:bg-error-700/20 text-error-600 dark:text-error-400',
  };

  return (
    <div className="card card-hover p-5 animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
          {loading ? (
            <div className="mt-2 h-8 w-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
          ) : (
            <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
          )}
        </div>
        <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center', colorMap[color])}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1 text-xs">
          {trend.up ? (
            <TrendingUp className="h-3.5 w-3.5 text-success-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-error-500" />
          )}
          <span className={trend.up ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'}>
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}
