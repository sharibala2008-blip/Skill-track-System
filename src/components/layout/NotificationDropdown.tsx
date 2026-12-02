import { useState, useRef, useEffect, type ReactNode } from 'react';
import { Bell, CheckCircle2, Clock, AlertCircle, TrendingUp } from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';

interface Notification {
  id: string;
  icon: 'task' | 'complete' | 'warning' | 'progress';
  message: string;
  time: string;
  read: boolean;
}

const iconMap = {
  task: { icon: Clock, color: 'text-warning-500 bg-warning-50 dark:bg-warning-700/20' },
  complete: { icon: CheckCircle2, color: 'text-success-500 bg-success-50 dark:bg-success-700/20' },
  warning: { icon: AlertCircle, color: 'text-error-500 bg-error-50 dark:bg-error-700/20' },
  progress: { icon: TrendingUp, color: 'text-primary-500 bg-primary-50 dark:bg-primary-700/20' },
};

export default function NotificationDropdown({ notifications }: { notifications: Notification[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-error-500 ring-2 ring-white dark:ring-gray-800" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 card max-h-96 overflow-y-auto animate-scale-in z-50">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => {
                const { icon: Icon, color } = iconMap[n.icon];
                return (
                  <div
                    key={n.id}
                    className={cn(
                      'flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer',
                      !n.read && 'bg-primary-50/50 dark:bg-primary-700/10'
                    )}
                  >
                    <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0', color)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 dark:text-gray-200">{n.message}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        {formatRelativeTime(n.time)}
                      </p>
                    </div>
                    {!n.read && <div className="h-2 w-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
