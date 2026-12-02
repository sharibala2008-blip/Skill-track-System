import { supabase } from '@/lib/supabase';

export async function insertDemoData(): Promise<void> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error('Not authenticated');

  // Check if user already has data
  const { data: existingSkills } = await supabase.from('skills').select('id').limit(1);
  if (existingSkills && existingSkills.length > 0) {
    throw new Error('You already have data. Demo data can only be added to an empty account.');
  }

  // Skills
  const skills = [
    { skill_name: 'Java', category: 'Programming', proficiency: 80 },
    { skill_name: 'Python', category: 'Programming', proficiency: 75 },
    { skill_name: 'DSA', category: 'DSA', proficiency: 65 },
    { skill_name: 'HTML/CSS', category: 'Web Development', proficiency: 85 },
    { skill_name: 'SQL', category: 'Database', proficiency: 70 },
    { skill_name: 'Machine Learning', category: 'AI/ML', proficiency: 60 },
  ];
  const { error: skillsError } = await supabase.from('skills').insert(skills);
  if (skillsError) throw skillsError;

  // Tasks
  const today = new Date();
  const addDays = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().split('T')[0];
  };

  const tasks = [
    { title: 'Complete Java arrays practice', description: 'Practice problems on arrays from HackerRank', category: 'Java', priority: 'High', due_date: addDays(1), completed: false },
    { title: 'Study binary search', description: 'Learn binary search algorithm and solve 5 problems', category: 'DSA', priority: 'Medium', due_date: addDays(3), completed: false },
    { title: 'Build login page', description: 'Create a responsive login page with form validation', category: 'Web Development', priority: 'Medium', due_date: addDays(5), completed: false },
    { title: 'Learn SQL joins', description: 'Study inner, left, right and full joins', category: 'Database', priority: 'Low', due_date: addDays(7), completed: false },
    { title: 'Practice Python loops', description: 'Complete 10 loop exercises', category: 'Python', priority: 'High', due_date: addDays(-1), completed: true },
    { title: 'Read about neural networks', description: 'Study basics of neural networks and backpropagation', category: 'AI/ML', priority: 'Medium', due_date: addDays(-3), completed: true },
  ];
  const { error: tasksError } = await supabase.from('tasks').insert(tasks);
  if (tasksError) throw tasksError;

  // Projects
  const projects = [
    {
      title: 'Student Attendance System',
      description: 'A web-based attendance management system using face recognition.',
      technologies: ['Python', 'OpenCV', 'Flask', 'SQLite'],
      status: 'In Progress',
      progress: 65,
      start_date: addDays(-30),
      end_date: addDays(30),
      github_url: 'https://github.com/example/attendance-system',
    },
    {
      title: 'AI Resume Analyzer',
      description: 'An AI-powered tool that analyzes resumes and provides improvement suggestions.',
      technologies: ['Python', 'NLP', 'React', 'FastAPI'],
      status: 'Planning',
      progress: 15,
      start_date: addDays(-7),
      end_date: addDays(60),
      github_url: 'https://github.com/example/resume-analyzer',
    },
    {
      title: 'Personal Portfolio Website',
      description: 'A modern portfolio website showcasing projects and skills.',
      technologies: ['React', 'TypeScript', 'Tailwind CSS'],
      status: 'Completed',
      progress: 100,
      start_date: addDays(-60),
      end_date: addDays(-10),
      github_url: 'https://github.com/example/portfolio',
    },
  ];
  const { error: projectsError } = await supabase.from('projects').insert(projects);
  if (projectsError) throw projectsError;

  // Learning activity (last 7 days)
  const activities = [
    { activity_date: addDays(-6), minutes: 45, topic: 'Java arrays' },
    { activity_date: addDays(-5), minutes: 60, topic: 'Binary search' },
    { activity_date: addDays(-4), minutes: 30, topic: 'CSS flexbox' },
    { activity_date: addDays(-3), minutes: 90, topic: 'SQL joins' },
    { activity_date: addDays(-2), minutes: 50, topic: 'Python loops' },
    { activity_date: addDays(-1), minutes: 75, topic: 'Neural networks' },
    { activity_date: addDays(0), minutes: 40, topic: 'React hooks' },
  ];
  const { error: activityError } = await supabase.from('learning_activity').insert(activities);
  if (activityError) throw activityError;
}
