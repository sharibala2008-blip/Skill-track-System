import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  Edit2,
  Trash2,
  Search,
  Github,
  Calendar,
  X as XIcon,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ProjectCard from '@/components/features/ProjectCard';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { PROJECT_STATUSES, type Project } from '@/types';

interface ProjectFormData {
  title: string;
  description: string;
  technologies: string;
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  github_url: string;
}

const statusBadge: Record<string, 'primary' | 'success' | 'warning' | 'gray' | 'accent'> = {
  Planning: 'gray',
  'In Progress': 'primary',
  Completed: 'success',
  'On Hold': 'warning',
};

export default function Projects() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === 'true');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteProject, setDeleteProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ProjectFormData>({
    title: '',
    description: '',
    technologies: '',
    status: 'Planning',
    progress: 0,
    start_date: '',
    end_date: '',
    github_url: '',
  });
  const [formErrors, setFormErrors] = useState<{ title?: string }>({});

  async function fetchProjects() {
    setLoading(true);
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) {
      toast(error.message, 'error');
    } else {
      setProjects(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  function openAdd() {
    setEditingProject(null);
    setFormData({
      title: '',
      description: '',
      technologies: '',
      status: 'Planning',
      progress: 0,
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      github_url: '',
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description || '',
      technologies: project.technologies.join(', '),
      status: project.status,
      progress: project.progress,
      start_date: project.start_date || '',
      end_date: project.end_date || '',
      github_url: project.github_url || '',
    });
    setFormErrors({});
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormErrors({ title: 'Project title is required' });
      return;
    }
    setSaving(true);
    const techs = formData.technologies
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      technologies: techs,
      status: formData.status,
      progress: formData.progress,
      start_date: formData.start_date || null,
      end_date: formData.end_date || null,
      github_url: formData.github_url.trim() || null,
      updated_at: new Date().toISOString(),
    };
    if (editingProject) {
      const { error } = await supabase.from('projects').update(payload).eq('id', editingProject.id);
      setSaving(false);
      if (error) toast(error.message, 'error');
      else {
        toast('Project updated successfully!', 'success');
        setModalOpen(false);
        fetchProjects();
      }
    } else {
      const { error } = await supabase.from('projects').insert(payload);
      setSaving(false);
      if (error) toast(error.message, 'error');
      else {
        toast('Project added successfully!', 'success');
        setModalOpen(false);
        fetchProjects();
      }
    }
  }

  async function handleDelete() {
    if (!deleteProject) return;
    setDeleting(true);
    const { error } = await supabase.from('projects').delete().eq('id', deleteProject.id);
    setDeleting(false);
    if (error) {
      toast(error.message, 'error');
    } else {
      toast('Project deleted successfully!', 'success');
      setDeleteProject(null);
      fetchProjects();
    }
  }

  const filtered = projects.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase()) ||
      p.technologies.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Projects</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Track your projects from planning to completion.</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add Project
        </Button>
      </div>

      {/* Search + filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-gray-900 dark:text-gray-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-2.5 text-gray-600 dark:text-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
        >
          <option value="all">All statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ListSkeleton count={2} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            icon={FolderGit2}
            title={search || statusFilter !== 'all' ? 'No projects found' : 'No projects added yet'}
            description={search || statusFilter !== 'all' ? 'Try adjusting your search or filter.' : 'Start by adding your first project.'}
            action={search || statusFilter !== 'all' ? undefined : <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Your First Project</Button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={() => openEdit(project)}
              onDelete={() => setDeleteProject(project)}
            />
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingProject ? 'Edit Project' : 'Add Project'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Project title"
            placeholder="e.g. Student Attendance System"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            error={formErrors.title}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the project..."
              rows={3}
              className="input-base resize-none"
            />
          </div>
          <Input
            label="Technologies (comma-separated)"
            placeholder="e.g. React, Python, MongoDB"
            value={formData.technologies}
            onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input-base"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Progress: {formData.progress}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formData.progress}
                onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                className="w-full accent-primary-600 mt-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Start date</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="input-base"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">End date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="input-base"
              />
            </div>
          </div>
          <Input
            label="GitHub URL"
            placeholder="https://github.com/username/project"
            value={formData.github_url}
            onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editingProject ? 'Save Changes' : 'Add Project'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteProject}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteProject?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteProject(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
}
