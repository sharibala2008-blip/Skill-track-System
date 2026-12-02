import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  GraduationCap,
  CheckCircle2,
  FolderGit2,
  Clock,
  Plus,
  Sparkles,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/ui/StatCard';
import ChartCard from '@/components/ui/ChartCard';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { CardSkeleton, ListSkeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useQuery } from '@/hooks/useQuery';
import { supabase } from '@/lib/supabase';
import { getGreeting } from '@/lib/utils';
import { insertDemoData } from '@/services/demoData';
import type { Skill, Task, Project, LearningActivity } from '@/types';

const PIE_COLORS = ['#22c55e', '#f59e0b'];

export default function Dashboard() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const { data: skills, loading: skillsLoading } = useQuery<Skill[]>('dashboard-skills', async () => {
    const { data, error } = await supabase.from('skills').select('*').order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

  const { data: tasks, loading: tasksLoading } = useQuery<Task[]>('dashboard-tasks', async () => {
    const { data, error } = await supabase.from('tasks').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

  const { data: projects, loading: projectsLoading } = useQuery<Project[]>('dashboard-projects', async () => {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

  const { data: activities, loading: activitiesLoading } = useQuery<LearningActivity[]>('dashboard-activities', async () => {
    const { data, error } = await supabase.from('learning_activity').select('*').order('activity_date', { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

  const stats = useMemo(() => {
    const completedTasks = tasks?.filter((t) => t.completed).length ?? 0;
    const activeProjects = projects?.filter((p) => p.status === 'In Progress' || p.status === 'Planning').length ?? 0;
    const learningMinutes = activities?.reduce((sum, a) => sum + a.minutes, 0) ?? 0;
    const learningHours = Math.round((learningMinutes / 60) * 10) / 10;
    return {
      totalSkills: skills?.length ?? 0,
      completedTasks,
      activeProjects,
      learningHours,
    };
  }, [skills, tasks, projects, activities]);

  const skillChartData = useMemo(() => {
    return (skills ?? []).map((s) => ({
      name: s.skill_name,
      proficiency: s.proficiency,
    }));
  }, [skills]);

  const weeklyActivityData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayMap = new Map<string, number>();
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayName = days[(d.getDay() + 6) % 7];
      dayMap.set(dayName, 0);
    }
    (activities ?? []).forEach((a) => {
      const d = new Date(a.activity_date);
      const dayName = days[(d.getDay() + 6) % 7];
      if (dayMap.has(dayName)) {
        dayMap.set(dayName, dayMap.get(dayName)! + a.minutes);
      }
    });
    return Array.from(dayMap.entries()).map(([name, minutes]) => ({ name, minutes }));
  }, [activities]);

  const taskCompletionData = useMemo(() => {
    const completed = tasks?.filter((t) => t.completed).length ?? 0;
    const pending = (tasks?.length ?? 0) - completed;
    return [
      { name: 'Completed', value: completed },
      { name: 'Pending', value: pending },
    ];
  }, [tasks]);

  const hasNoData = !skillsLoading && !tasksLoading && !projectsLoading && (skills?.length === 0 && tasks?.length === 0 && projects?.length === 0);

  async function handleLoadDemo() {
    try {
      await insertDemoData();
      toast('Demo data added successfully!', 'success');
      // Reload the page to refresh all data
      setTimeout(() => window.location.reload(), 500);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to add demo data', 'error');
    }
  }

  const isLoading = skillsLoading || tasksLoading || projectsLoading || activitiesLoading;

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Student'} 
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Track your skills, learning and projects in one place.
        </p>
      </div>

      {hasNoData ? (
        <div className="card p-8 mb-6">
          <EmptyState
            icon={Sparkles}
            title="Welcome to SkillTrack!"
            description="Your dashboard is empty. Add your first skill, task, or project — or load demo data to see how everything works."
            action={
              <div className="flex flex-col sm:flex-row gap-3">
                <Button onClick={handleLoadDemo}>
                  <Sparkles className="h-4 w-4" />
                  Load Demo Data
                </Button>
                <Button variant="secondary" onClick={() => navigate('/skills')}>
                  Add Your First Skill
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {isLoading ? (
              <>
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </>
            ) : (
              <>
                <StatCard label="Total Skills" value={stats.totalSkills} icon={GraduationCap} color="primary" />
                <StatCard label="Completed Tasks" value={stats.completedTasks} icon={CheckCircle2} color="success" />
                <StatCard label="Active Projects" value={stats.activeProjects} icon={FolderGit2} color="warning" />
                <StatCard label="Learning Hours" value={stats.learningHours} icon={Clock} color="accent" />
              </>
            )}
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Button size="sm" onClick={() => navigate('/skills?new=true')}>
              <Plus className="h-4 w-4" /> Add Skill
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/tasks?new=true')}>
              <Plus className="h-4 w-4" /> Add Task
            </Button>
            <Button size="sm" variant="secondary" onClick={() => navigate('/projects?new=true')}>
              <Plus className="h-4 w-4" /> Add Project
            </Button>
          </div>

          {/* Charts */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-5 h-80"><CardSkeleton /></div>
              <div className="card p-5 h-80"><CardSkeleton /></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Skill proficiency */}
              <ChartCard title="Skill Proficiency" icon={GraduationCap}>
                {skillChartData.length === 0 ? (
                  <EmptyStateSmall icon={GraduationCap} message="No skills added yet" />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={skillChartData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={50} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.5rem',
                          border: '1px solid #e5e7eb',
                          fontSize: '0.875rem',
                        }}
                      />
                      <Bar dataKey="proficiency" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={50} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              {/* Weekly learning activity */}
              <ChartCard title="Weekly Learning Activity" icon={TrendingUp}>
                {weeklyActivityData.every((d) => d.minutes === 0) ? (
                  <EmptyStateSmall icon={Clock} message="No learning activity this week" />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={weeklyActivityData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.5rem',
                          border: '1px solid #e5e7eb',
                          fontSize: '0.875rem',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="minutes"
                        stroke="#06b6d4"
                        strokeWidth={2}
                        dot={{ fill: '#06b6d4', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </div>
          )}

          {/* Task completion pie + recent tasks */}
          {!isLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ChartCard title="Task Completion" icon={CheckCircle2} className="lg:col-span-1">
                {tasks?.length === 0 ? (
                  <EmptyStateSmall icon={CheckCircle2} message="No tasks yet" />
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={taskCompletionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {taskCompletionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.5rem',
                          border: '1px solid #e5e7eb',
                          fontSize: '0.875rem',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
                {(tasks?.length ?? 0) > 0 && (
                  <div className="flex items-center justify-center gap-4 mt-2 text-xs">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-success-500" /> Completed ({taskCompletionData[0].value})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-warning-500" /> Pending ({taskCompletionData[1].value})
                    </span>
                  </div>
                )}
              </ChartCard>

              {/* Recent tasks */}
              <div className="card p-5 lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Recent Tasks</h3>
                  <button
                    onClick={() => navigate('/tasks')}
                    className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    View all
                  </button>
                </div>
                {tasksLoading ? (
                  <ListSkeleton count={3} />
                ) : (tasks?.length ?? 0) === 0 ? (
                  <EmptyStateSmall icon={CheckCircle2} message="No tasks yet" />
                ) : (
                  <div className="space-y-2">
                    {(tasks ?? []).slice(0, 5).map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <div
                          className={`h-5 w-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                            task.completed
                              ? 'bg-success-500 border-success-500'
                              : 'border-gray-300 dark:border-gray-600'
                          }`}
                        >
                          {task.completed && <CheckCircle2 className="h-3 w-3 text-white" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              task.completed
                                ? 'line-through text-gray-400 dark:text-gray-500'
                                : 'text-gray-900 dark:text-gray-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{task.category}</p>
                        </div>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            task.priority === 'High'
                              ? 'bg-error-100 dark:bg-error-700/30 text-error-700 dark:text-error-300'
                              : task.priority === 'Medium'
                              ? 'bg-warning-100 dark:bg-warning-700/30 text-warning-700 dark:text-warning-300'
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

function EmptyStateSmall({ icon: Icon, message }: { icon: typeof GraduationCap; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[200px] text-center">
      <Icon className="h-8 w-8 text-gray-300 dark:text-gray-600 mb-2" />
      <p className="text-sm text-gray-400 dark:text-gray-500">{message}</p>
    </div>
  );
}
