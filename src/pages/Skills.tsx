import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  GraduationCap,
  Plus,
  Edit2,
  Trash2,
  Search,
  Code,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import SkillCard from '@/components/features/SkillCard';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import EmptyState from '@/components/ui/EmptyState';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { SKILL_CATEGORIES, proficiencyToLevel, type Skill, type ProficiencyLevel } from '@/types';

interface SkillFormData {
  skill_name: string;
  category: string;
  proficiency: number;
}

const LEVELS: ProficiencyLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function Skills() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === 'true');
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [deleteSkill, setDeleteSkill] = useState<Skill | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [formData, setFormData] = useState<SkillFormData>({
    skill_name: '',
    category: 'Programming',
    proficiency: 50,
  });
  const [formErrors, setFormErrors] = useState<{ skill_name?: string }>({});
  const [saving, setSaving] = useState(false);

  async function fetchSkills() {
    setLoading(true);
    const { data, error } = await supabase.from('skills').select('*').order('created_at', { ascending: false });
    if (error) {
      toast(error.message, 'error');
    } else {
      setSkills(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchSkills();
  }, []);

  function openAdd() {
    setEditingSkill(null);
    setFormData({ skill_name: '', category: 'Programming', proficiency: 50 });
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditingSkill(skill);
    setFormData({
      skill_name: skill.skill_name,
      category: skill.category || 'Programming',
      proficiency: skill.proficiency,
    });
    setFormErrors({});
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.skill_name.trim()) {
      setFormErrors({ skill_name: 'Skill name is required' });
      return;
    }
    setSaving(true);
    if (editingSkill) {
      const { error } = await supabase
        .from('skills')
        .update({
          skill_name: formData.skill_name.trim(),
          category: formData.category,
          proficiency: formData.proficiency,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingSkill.id);
      setSaving(false);
      if (error) {
        toast(error.message, 'error');
      } else {
        toast('Skill updated successfully!', 'success');
        setModalOpen(false);
        fetchSkills();
      }
    } else {
      const { error } = await supabase.from('skills').insert({
        skill_name: formData.skill_name.trim(),
        category: formData.category,
        proficiency: formData.proficiency,
      });
      setSaving(false);
      if (error) {
        toast(error.message, 'error');
      } else {
        toast('Skill added successfully!', 'success');
        setModalOpen(false);
        fetchSkills();
      }
    }
  }

  async function handleDelete() {
    if (!deleteSkill) return;
    setDeleting(true);
    const { error } = await supabase.from('skills').delete().eq('id', deleteSkill.id);
    setDeleting(false);
    if (error) {
      toast(error.message, 'error');
    } else {
      toast('Skill deleted successfully!', 'success');
      setDeleteSkill(null);
      fetchSkills();
    }
  }

  const filtered = skills.filter(
    (s) =>
      s.skill_name.toLowerCase().includes(search.toLowerCase()) ||
      (s.category || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Skills</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage and track your technical skills.</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add Skill
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skills..."
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-gray-900 dark:text-gray-100"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListSkeleton key={i} count={1} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            icon={GraduationCap}
            title={search ? 'No skills found' : 'No skills added yet'}
            description={search ? 'Try a different search term.' : 'Start by adding your first skill to track your progress.'}
            action={!search && <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Your First Skill</Button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              onEdit={() => openEdit(skill)}
              onDelete={() => setDeleteSkill(skill)}
            />
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSkill ? 'Edit Skill' : 'Add Skill'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Skill name"
            placeholder="e.g. Java, Python, React"
            value={formData.skill_name}
            onChange={(e) => setFormData({ ...formData, skill_name: e.target.value })}
            error={formErrors.skill_name}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="input-base"
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Proficiency: {formData.proficiency}% ({proficiencyToLevel(formData.proficiency)})
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={formData.proficiency}
              onChange={(e) => setFormData({ ...formData, proficiency: parseInt(e.target.value) })}
              className="w-full accent-primary-600"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              {LEVELS.map((lvl) => (
                <span key={lvl}>{lvl}</span>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editingSkill ? 'Save Changes' : 'Add Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteSkill}
        title="Delete Skill"
        message={`Are you sure you want to delete "${deleteSkill?.skill_name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteSkill(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
}
