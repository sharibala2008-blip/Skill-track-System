import { useState, useMemo } from 'react';
import {
  User,
  Mail,
  Building2,
  BookOpen,
  GraduationCap,
  Edit2,
  Save,
  X,
  Camera,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import ProgressBar from '@/components/ui/ProgressBar';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { getInitials } from '@/lib/utils';

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduated'];

export default function Profile() {
  const { profile, user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    college: profile?.college || '',
    department: profile?.department || '',
    year: profile?.year || '',
    bio: profile?.bio || '',
  });

  const completion = useMemo(() => {
    if (!profile) return 0;
    const fields = ['full_name', 'email', 'college', 'department', 'year', 'bio'];
    const filled = fields.filter((f) => profile[f as keyof typeof profile]).length;
    return Math.round((filled / fields.length) * 100);
  }, [profile]);

  async function handleSave() {
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: formData.full_name.trim() || null,
        college: formData.college.trim() || null,
        department: formData.department.trim() || null,
        year: formData.year || null,
        bio: formData.bio.trim() || null,
      })
      .eq('id', user!.id);
    setSaving(false);
    if (error) {
      toast(error.message, 'error');
    } else {
      toast('Profile updated successfully!', 'success');
      setEditing(false);
      await refreshProfile();
    }
  }

  function cancelEdit() {
    setFormData({
      full_name: profile?.full_name || '',
      college: profile?.college || '',
      department: profile?.department || '',
      year: profile?.year || '',
      bio: profile?.bio || '',
    });
    setEditing(false);
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Profile</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">View and update your student profile.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="card p-6 text-center">
          <div className="relative inline-block mb-4">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold mx-auto">
              {getInitials(profile?.full_name)}
            </div>
            {editing && (
              <button className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 hover:text-primary-600 shadow-sm">
                <Camera className="h-4 w-4" />
              </button>
            )}
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {profile?.full_name || 'Student'}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{profile?.email}</p>

          {/* Completion */}
          <div className="mt-6 text-left">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Completion</span>
              <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">{completion}%</span>
            </div>
            <ProgressBar value={completion} />
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">College</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                {profile?.college || 'Not set'}
              </p>
            </div>
            <div className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-3">
              <p className="text-xs text-gray-500 dark:text-gray-400">Year</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {profile?.year || 'Not set'}
              </p>
            </div>
          </div>
        </div>

        {/* Details / Edit form */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {editing ? 'Edit Profile' : 'Profile Details'}
            </h2>
            {!editing ? (
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                <Edit2 className="h-4 w-4" /> Edit
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={cancelEdit}>
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSave} loading={saving}>
                  <Save className="h-4 w-4" /> Save
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <ProfileField
              icon={User}
              label="Full Name"
              value={profile?.full_name}
              editing={editing}
              formValue={formData.full_name}
              onChange={(v) => setFormData({ ...formData, full_name: v })}
            />
            <ProfileField
              icon={Mail}
              label="Email"
              value={profile?.email}
              editing={false}
              formValue=""
              onChange={() => {}}
            />
            <ProfileField
              icon={Building2}
              label="College"
              value={profile?.college}
              editing={editing}
              formValue={formData.college}
              onChange={(v) => setFormData({ ...formData, college: v })}
            />
            <ProfileField
              icon={BookOpen}
              label="Department"
              value={profile?.department}
              editing={editing}
              formValue={formData.department}
              onChange={(v) => setFormData({ ...formData, department: v })}
            />
            {/* Year - select when editing */}
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                <GraduationCap className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Year</label>
                {editing ? (
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="input-base"
                  >
                    <option value="">Select year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {profile?.year || 'Not set'}
                  </p>
                )}
              </div>
            </div>
            {/* Bio */}
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Bio</label>
                {editing ? (
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={3}
                    placeholder="Tell us about yourself..."
                    className="input-base resize-none"
                  />
                ) : (
                  <p className="text-sm text-gray-700 dark:text-gray-200">
                    {profile?.bio || 'No bio added yet.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function ProfileField({
  icon: Icon,
  label,
  value,
  editing,
  formValue,
  onChange,
}: {
  icon: typeof User;
  label: string;
  value: string | null | undefined;
  editing: boolean;
  formValue: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="h-10 w-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
        <Icon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
      </div>
      <div className="flex-1">
        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</label>
        {editing ? (
          <Input value={formValue} onChange={(e) => onChange(e.target.value)} placeholder={`Enter your ${label.toLowerCase()}`} />
        ) : (
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {value || 'Not set'}
          </p>
        )}
      </div>
    </div>
  );
}
