export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  college: string | null;
  department: string | null;
  year: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Skill {
  id: string;
  user_id: string;
  skill_name: string;
  category: string | null;
  proficiency: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: string | null;
  priority: string;
  due_date: string | null;
  completed: boolean;
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  technologies: string[];
  status: string;
  progress: number;
  start_date: string | null;
  end_date: string | null;
  github_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface LearningActivity {
  id: string;
  user_id: string;
  activity_date: string;
  minutes: number;
  topic: string | null;
  created_at: string;
}

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export const SKILL_CATEGORIES = [
  'Programming',
  'AI/ML',
  'Web Development',
  'Database',
  'DSA',
  'DevOps',
  'Other',
] as const;

export const TASK_CATEGORIES = [
  'Java',
  'Python',
  'DSA',
  'AI/ML',
  'Web Development',
  'Database',
  'Other',
] as const;

export const PRIORITIES = ['Low', 'Medium', 'High'] as const;

export const PROJECT_STATUSES = [
  'Planning',
  'In Progress',
  'Completed',
  'On Hold',
] as const;

export function proficiencyToLevel(p: number): ProficiencyLevel {
  if (p >= 90) return 'Expert';
  if (p >= 70) return 'Advanced';
  if (p >= 40) return 'Intermediate';
  return 'Beginner';
}
