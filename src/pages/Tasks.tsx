import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ListTodo,
  Plus,
  Edit2,
  Trash2,
  Search,
  Calendar,
  CheckCircle2,
  Circle,
  Flag,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { ListSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { TASK_CATEGORIES, PRIORITIES, type Task } from '@/types';
import { formatDate, isOverdue, cn } from '@/lib/utils';

type FilterType = 'all' | 'pending' | 'completed' | 'high';
type SortType = 'created' | 'due' | 'priority';

interface TaskFormData {
  title: string;
  description: string;
  category: string;
  priority: string;
  due_date: string;
}

const priorityBadge: Record<string, 'error' | 'warning' | 'gray'> = {
  High: 'error',
  Medium: 'warning',
  Low: 'gray',
};

const priorityWeight: Record<string, number> = { High: 3, Medium: 2, Low: 1 };

const filters: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'high', label: 'High Priority' },
];

export default function Tasks() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('created');
  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === 'true');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    category: 'Java',
    priority: 'Medium',
    due_date: '',
  });
  const [formErrors, setFormErrors] = useState<{ title?: string }>({});

  async function fetchTasks() {
    setLoading(true);
    const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
    if (error) {
      toast(error.message, 'error');
    } else {
      setTasks(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  function openAdd() {
    setEditingTask(null);
    setFormData({ title: '', description: '', category: 'Java', priority: 'Medium', due_date: '' });
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      category: task.category || 'Other',
      priority: task.priority,
      due_date: task.due_date || '',
    });
    setFormErrors({});
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormErrors({ title: 'Title is required' });
      return;
    }
    setSaving(true);
    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      category: formData.category,
      priority: formData.priority,
      due_date: formData.due_date || null,
    };
    if (editingTask) {
      const { error } = await supabase.from('tasks').update(payload).eq('id', editingTask.id);
      setSaving(false);
      if (error) toast(error.message, 'error');
      else {
        toast('Task updated successfully!', 'success');
        setModalOpen(false);
        fetchTasks();
      }
    } else {
      const { error } = await supabase.from('tasks').insert(payload);
      setSaving(false);
      if (error) toast(error.message, 'error');
      else {
        toast('Task added successfully!', 'success');
        setModalOpen(false);
        fetchTasks();
      }
    }
  }

  async function handleToggle(task: Task) {
    setTogglingId(task.id);
    const { error } = await supabase.from('tasks').update({ completed: !task.completed }).eq('id', task.id);
    setTogglingId(null);
    if (error) {
      toast(error.message, 'error');
    } else {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
      toast(task.completed ? 'Task marked as pending' : 'Task completed!', 'success');
    }
  }

  async function handleDelete() {
    if (!deleteTask) return;
    setDeleting(true);
    const { error } = await supabase.from('tasks').delete().eq('id', deleteTask.id);
    setDeleting(false);
    if (error) {
      toast(error.message, 'error');
    } else {
      toast('Task deleted successfully!', 'success');
      setDeleteTask(null);
      fetchTasks();
    }
  }

  const filteredAndSorted = useMemo(() => {
    let result = [...tasks];
    // Filter
    if (filter === 'pending') result = result.filter((t) => !t.completed);
    else if (filter === 'completed') result = result.filter((t) => t.completed);
    else if (filter === 'high') result = result.filter((t) => t.priority === 'High');
    // Search
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)
      );
    }
    // Sort
    if (sortBy === 'due') {
      result.sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      });
    } else if (sortBy === 'priority') {
      result.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    } else {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return result;
  }, [tasks, filter, search, sortBy]);

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Learning Tasks</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage your learning tasks and stay on track.</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add Task
        </Button>
      </div>

      {/* Search + Filters */}
      <div className="mb-6 space-y-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-gray-900 dark:text-gray-100"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5 flex-wrap">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                  filter === f.key
                    ? 'bg-primary-600 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="text-sm rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-gray-600 dark:text-gray-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
            >
              <option value="created">Newest first</option>
              <option value="due">Due date</option>
              <option value="priority">Priority</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <ListSkeleton count={4} />
      ) : filteredAndSorted.length === 0 ? (
        <div className="card p-8">
          <EmptyState
            icon={ListTodo}
            title={search || filter !== 'all' ? 'No tasks found' : 'No tasks added yet'}
            description={search || filter !== 'all' ? 'Try adjusting your search or filters.' : 'Start by adding your first learning task.'}
            action={search || filter !== 'all' ? undefined : <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Your First Task</Button>}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAndSorted.map((task) => {
            const overdue = !task.completed && isOverdue(task.due_date);
            return (
              <div
                key={task.id}
                className={cn(
                  'card p-4 group flex items-start gap-3 animate-slide-up',
                  task.completed && 'opacity-60'
                )}
              >
                {/* Checkbox */}
                <button
                  onClick={() => handleToggle(task)}
                  disabled={togglingId === task.id}
                  className={cn(
                    'mt-0.5 h-5 w-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all',
                    task.completed
                      ? 'bg-success-500 border-success-500'
                      : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
                  )}
                >
                  {task.completed && <CheckCircle2 className="h-3 w-3 text-white" />}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={cn(
                          'text-sm font-semibold',
                          task.completed
                            ? 'line-through text-gray-400 dark:text-gray-500'
                            : 'text-gray-900 dark:text-gray-100'
                        )}
                      >
                        {task.title}
                      </h3>
                      {task.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button
                        onClick={() => openEdit(task)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-700/20 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTask(task)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-error-600 hover:bg-error-50 dark:hover:bg-error-700/20 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <Badge variant={priorityBadge[task.priority]}>
                      <Flag className="h-3 w-3 mr-1" />
                      {task.priority}
                    </Badge>
                    <Badge variant="gray">{task.category}</Badge>
                    {task.due_date && (
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 text-xs',
                          overdue ? 'text-error-600 dark:text-error-400 font-medium' : 'text-gray-500 dark:text-gray-400'
                        )}
                      >
                        <Calendar className="h-3 w-3" />
                        {formatDate(task.due_date)}
                        {overdue && ' (overdue)'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingTask ? 'Edit Task' : 'Add Task'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Title"
            placeholder="e.g. Complete Java arrays practice"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            error={formErrors.title}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Optional details about this task..."
              rows={3}
              className="input-base resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-base"
              >
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="input-base"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Due date</label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="input-base"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editingTask ? 'Save Changes' : 'Add Task'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTask?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTask(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
}
