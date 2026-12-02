import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'gray' | 'accent';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  primary: 'bg-primary-100 dark:bg-primary-700/30 text-primary-700 dark:text-primary-300',
  success: 'bg-success-100 dark:bg-success-700/30 text-success-700 dark:text-success-300',
  warning: 'bg-warning-100 dark:bg-warning-700/30 text-warning-700 dark:text-warning-300',
  error: 'bg-error-100 dark:bg-error-700/30 text-error-700 dark:text-error-300',
  gray: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300',
  accent: 'bg-accent-100 dark:bg-accent-700/30 text-accent-700 dark:text-accent-300',
};

export default function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
