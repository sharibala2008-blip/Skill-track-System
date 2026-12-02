import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  GraduationCap,
  CheckCircle2,
  FolderGit2,
  Clock,
  Target,
  Award,
  Activity,
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import ChartCard from '@/components/ui/ChartCard';
import ProgressBar from '@/components/ui/ProgressBar';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useQuery } from '@/hooks/useQuery';
import { supabase } from '@/lib/supabase';
import type { Skill, Task, Project, LearningActivity } from '@/types';

const PIE_COLORS = ['#6366f1', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];
const STATUS_COLORS = ['#6b7280', '#6366f1', '#22c55e', '#f59e0b'];

export default function Progress() {
  const { data: skills, loading: skillsLoading } = useQuery<Skill[]>('progress-skills', async () => {
    const { data, error } = await supabase.from('skills').select('*');
    if (error) throw error;
    return data ?? [];
  });

  const { data: tasks, loading: tasksLoading } = useQuery<Task[]>('progress-tasks', async () => {
    const { data, error } = await supabase.from('tasks').select('*');
    if (error) throw error;
    return data ?? [];
  });

  const { data: projects, loading: projectsLoading } = useQuery<Project[]>('progress-projects', async () => {
    const { data, error } = await supabase.from('projects').select('*');
    if (error) throw error;
    return data ?? [];
  });

  const { data: activities, loading: activitiesLoading } = useQuery<LearningActivity[]>('progress-activities', async () => {
    const { data, error } = await supabase.from('learning_activity').select('*').order('activity_date', { ascending: true });
    if (error) throw error;
    return data ?? [];
  });

  const stats = useMemo(() => {
    const totalSkills = skills?.length ?? 0;
    const avgSkill = totalSkills > 0 ? Math.round((skills ?? []).reduce((s, sk) => s + sk.proficiency, 0) / totalSkills) : 0;
    const totalTasks = tasks?.length ?? 0;
    const completedTasks = (tasks ?? []).filter((t) => t.completed).length;
    const taskRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const totalProjects = projects?.length ?? 0;
    const completedProjects = (projects ?? []).filter((p) => p.status === 'Completed').length;
    const projectRate = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;
    const learningMinutes = (activities ?? []).reduce((s, a) => s + a.minutes, 0);
    const learningHours = Math.round((learningMinutes / 60) * 10) / 10;
    const overallProgress = Math.round((avgSkill + taskRate + projectRate) / 3);
    return {
      avgSkill,
      totalSkills,
      completedTasks,
      totalTasks,
      taskRate,
      completedProjects,
      totalProjects,
      projectRate,
      learningHours,
      overallProgress,
    };
  }, [skills, tasks, projects, activities]);

  const skillChartData = useMemo(
    () => (skills ?? []).map((s) => ({ name: s.skill_name, proficiency: s.proficiency })),
    [skills]
  );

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
      if (dayMap.has(dayName)) dayMap.set(dayName, dayMap.get(dayName)! + a.minutes);
    });
    return Array.from(dayMap.entries()).map(([name, minutes]) => ({ name, minutes }));
  }, [activities]);

  const taskStatusData = useMemo(() => {
    const completed = (tasks ?? []).filter((t) => t.completed).length;
    const pending = (tasks ?? []).length - completed;
    return [
      { name: 'Completed', value: completed },
      { name: 'Pending', value: pending },
    ].filter((d) => d.value > 0);
  }, [tasks]);

  const projectStatusData = useMemo(() => {
    const statuses = ['Planning', 'In Progress', 'Completed', 'On Hold'];
    return statuses
      .map((status, i) => ({
        name: status,
        value: (projects ?? []).filter((p) => p.status === status).length,
        fill: STATUS_COLORS[i],
      }))
      .filter((d) => d.value > 0);
  }, [projects]);

  const overallData = [{ name: 'Overall', value: stats.overallProgress, fill: '#6366f1' }];

  const isLoading = skillsLoading || tasksLoading || projectsLoading || activitiesLoading;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Progress Analytics</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Track your learning progress with detailed analytics and insights.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : (
        <>
          {/* Progress cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <ProgressCard
              icon={Award}
              label="Overall Progress"
              value={`${stats.overallProgress}%`}
              progress={stats.overallProgress}
              color="primary"
            />
            <ProgressCard
              icon={CheckCircle2}
              label="Tasks Completed"
              value={`${stats.completedTasks} / ${stats.totalTasks}`}
              progress={stats.taskRate}
              color="success"
            />
            <ProgressCard
              icon={FolderGit2}
              label="Projects Completed"
              value={`${stats.completedProjects} / ${stats.totalProjects}`}
              progress={stats.projectRate}
              color="warning"
            />
            <ProgressCard
              icon={Clock}
              label="Learning Time"
              value={`${stats.learningHours} hrs`}
              progress={Math.min(100, stats.learningHours * 2)}
              color="accent"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ChartCard title="Overall Skill Progress" icon={TrendingUp}>
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={250}>
                  <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="100%" data={overallData} startAngle={90} endAngle={-270}>
                    <RadialBar dataKey="value" cornerRadius={10} fill="#6366f1" background={{ fill: '#e5e7eb' }} />
                    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-gray-900 dark:fill-gray-100 text-3xl font-bold">
                      {stats.overallProgress}%
                    </text>
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">
                Average proficiency across {stats.totalSkills} skills
              </p>
            </ChartCard>

            <ChartCard title="Skill Proficiency" icon={GraduationCap}>
              {skillChartData.length === 0 ? (
                <EmptyChart message="No skills added yet" />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={skillChartData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={55} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e5e7eb', fontSize: '0.875rem' }} />
                    <Bar dataKey="proficiency" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <ChartCard title="Weekly Learning Activity" icon={Activity}>
              {weeklyActivityData.every((d) => d.minutes === 0) ? (
                <EmptyChart message="No learning activity this week" />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={weeklyActivityData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e5e7eb', fontSize: '0.875rem' }} />
                    <Line type="monotone" dataKey="minutes" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="Task Completion Rate" icon={Target}>
              {taskStatusData.length === 0 ? (
                <EmptyChart message="No tasks yet" />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={taskStatusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {taskStatusData.map((_, i) => (
                        <Cell key={i} fill={i === 0 ? '#22c55e' : '#f59e0b'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e5e7eb', fontSize: '0.875rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Project Status Distribution" icon={FolderGit2}>
              {projectStatusData.length === 0 ? (
                <EmptyChart message="No projects yet" />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={projectStatusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {projectStatusData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e5e7eb', fontSize: '0.875rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            {/* Skills breakdown */}
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="h-5 w-5 text-gray-400" />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Skill Breakdown</h3>
              </div>
              {skills?.length === 0 ? (
                <EmptyChart message="No skills to display" />
              ) : (
                <div className="space-y-3">
                  {(skills ?? []).map((skill) => (
                    <div key={skill.id}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{skill.skill_name}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{skill.proficiency}%</span>
                      </div>
                      <ProgressBar value={skill.proficiency} size="sm" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

function ProgressCard({
  icon: Icon,
  label,
  value,
  progress,
  color,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  progress: number;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    primary: 'text-primary-600 dark:text-primary-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    accent: 'text-accent-600 dark:text-accent-400',
  };
  return (
    <div className="card p-5 animate-slide-up">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`h-5 w-5 ${colorMap[color]}`} />
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">{value}</p>
      <ProgressBar value={progress} size="sm" />
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[200px] text-center">
      <TrendingUp className="h-8 w-8 text-gray-300 dark:text-gray-600 mb-2" />
      <p className="text-sm text-gray-400 dark:text-gray-500">{message}</p>
    </div>
  );
}
