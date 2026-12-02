import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Lock,
  LogOut,
  Bell,
  FolderGit2,
  Mail,
  User as UserIcon,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const { signOut, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const [taskReminders, setTaskReminders] = useState(() => localStorage.getItem('skilltrack-task-reminders') !== 'false');
  const [projectReminders, setProjectReminders] = useState(() => localStorage.getItem('skilltrack-project-reminders') !== 'false');

  function toggleTaskReminders() {
    const newVal = !taskReminders;
    setTaskReminders(newVal);
    localStorage.setItem('skilltrack-task-reminders', String(newVal));
    toast(`Task reminders ${newVal ? 'enabled' : 'disabled'}`, 'success');
  }

  function toggleProjectReminders() {
    const newVal = !projectReminders;
    setProjectReminders(newVal);
    localStorage.setItem('skilltrack-project-reminders', String(newVal));
    toast(`Project reminders ${newVal ? 'enabled' : 'disabled'}`, 'success');
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    setPasswordError(null);
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) {
      toast(error.message, 'error');
    } else {
      toast('Password changed successfully!', 'success');
      setNewPassword('');
      setConfirmPassword('');
    }
  }

  async function handleLogout() {
    await signOut();
    navigate('/login');
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage your preferences and account settings.</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Appearance */}
        <section className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sun className="h-5 w-5 text-gray-400" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Appearance</h2>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Choose how SkillTrack looks to you.</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setTheme('light')}
              className={cn(
                'flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
                theme === 'light'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-700/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <Sun className="h-6 w-6 text-warning-500" />
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Light Mode</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Bright and clean</p>
              </div>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={cn(
                'flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
                theme === 'dark'
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-700/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              )}
            >
              <Moon className="h-6 w-6 text-primary-500" />
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Dark Mode</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Easy on the eyes</p>
              </div>
            </button>
          </div>
        </section>

        {/* Notifications */}
        <section className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-5 w-5 text-gray-400" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Notifications</h2>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Manage what notifications you receive.</p>
          <div className="space-y-3">
            <ToggleRow
              icon={Bell}
              title="Task Reminders"
              description="Get notified about upcoming and overdue tasks"
              checked={taskReminders}
              onChange={toggleTaskReminders}
            />
            <ToggleRow
              icon={FolderGit2}
              title="Project Reminders"
              description="Get notified about project deadlines and updates"
              checked={projectReminders}
              onChange={toggleProjectReminders}
            />
          </div>
        </section>

        {/* Account */}
        <section className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserIcon className="h-5 w-5 text-gray-400" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Account</h2>
          </div>
          <div className="mb-5 flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
            <Mail className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Signed in as</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Lock className="h-4 w-4 text-gray-400" />
              Change Password
            </h3>
            <Input
              label="New password"
              isPassword
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="Confirm new password"
              isPassword
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={passwordError ?? undefined}
            />
            <Button type="submit" loading={changingPassword} size="sm">
              <Lock className="h-4 w-4" />
              Update Password
            </Button>
          </form>
        </section>

        {/* Logout */}
        <section className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <LogOut className="h-5 w-5 text-gray-400" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Sign Out</h2>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Sign out of your SkillTrack account.
          </p>
          <Button variant="danger" onClick={() => setLogoutConfirm(true)}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </section>
      </div>

      <ConfirmDialog
        open={logoutConfirm}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        confirmLabel="Sign Out"
        onConfirm={handleLogout}
        onCancel={() => setLogoutConfirm(false)}
      />
    </DashboardLayout>
  );
}

function ToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: typeof Bell;
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
          <Icon className="h-4 w-4 text-gray-500 dark:text-gray-400" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
        </div>
      </div>
      <button
        onClick={onChange}
        className={cn(
          'relative h-6 w-11 rounded-full transition-colors flex-shrink-0',
          checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}
