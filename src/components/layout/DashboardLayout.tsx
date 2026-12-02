import { useState, useMemo, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Task } from '@/types';
import { useQuery } from '@/hooks/useQuery';

interface NavNotification {
  id: string;
  icon: 'task' | 'complete' | 'warning' | 'progress';
  message: string;
  time: string;
  read: boolean;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, profile } = useAuth();

  // Fetch tasks for notifications
  const { data: tasks } = useQuery<Task[]>(
    'tasks',
    async () => {
      const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    { enabled: !!user }
  );

  const notifications = useMemo<NavNotification[]>(() => {
    const notifs: NavNotification[] = [];
    const now = new Date();

    // Due soon / overdue tasks
    const pendingTasks = tasks?.filter((t) => !t.completed) ?? [];
    const overdue = pendingTasks.filter((t) => {
      if (!t.due_date) return false;
      return new Date(t.due_date) < now;
    });
    const dueSoon = pendingTasks.filter((t) => {
      if (!t.due_date) return false;
      const due = new Date(t.due_date);
      const tomorrow = new Date();
      tomorrow.setDate(now.getDate() + 1);
      return due >= now && due <= tomorrow;
    });

    if (overdue.length > 0) {
      notifs.push({
        id: 'overdue',
        icon: 'warning',
        message: `You have ${overdue.length} overdue task${overdue.length > 1 ? 's' : ''}.`,
        time: new Date().toISOString(),
        read: false,
      });
    }

    if (dueSoon.length > 0) {
      notifs.push({
        id: 'due-soon',
        icon: 'task',
        message: `Your task "${dueSoon[0].title}" is due tomorrow.`,
        time: new Date().toISOString(),
        read: false,
      });
    }

    // Completed this week
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const completedThisWeek = (tasks ?? []).filter(
      (t) => t.completed && new Date(t.created_at) >= weekAgo
    );
    if (completedThisWeek.length > 0) {
      notifs.push({
        id: 'completed',
        icon: 'complete',
        message: `You completed ${completedThisWeek.length} task${completedThisWeek.length > 1 ? 's' : ''} this week.`,
        time: completedThisWeek[0].created_at,
        read: true,
      });
    }

    // Profile completion
    if (profile) {
      const fields = ['full_name', 'email', 'college', 'department', 'year', 'bio'];
      const filled = fields.filter((f) => profile[f as keyof typeof profile]).length;
      const pct = Math.round((filled / fields.length) * 100);
      if (pct < 100) {
        notifs.push({
          id: 'profile',
          icon: 'progress',
          message: `Your profile is ${pct}% complete. Update it to improve your experience.`,
          time: new Date().toISOString(),
          read: true,
        });
      }
    }

    return notifs;
  }, [tasks, profile]);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(true)} notifications={notifications} />
        <main className="flex-1 overflow-y-auto">
          <div className="px-4 lg:px-6 py-6 max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
