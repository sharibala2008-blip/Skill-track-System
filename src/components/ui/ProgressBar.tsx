import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export default function ProgressBar({ value, className, showLabel = false, size = 'md' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const color =
    clamped >= 70 ? 'bg-success-500'
    : clamped >= 40 ? 'bg-warning-500'
    : 'bg-error-500';

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden', size === 'sm' ? 'h-1.5' : 'h-2.5')}>
        <div
          className={cn('h-full rounded-full transition-all duration-500', color)}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">{clamped}%</span>
      )}
    </div>
  );
}
