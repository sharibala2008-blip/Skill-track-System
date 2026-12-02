import { Link } from 'react-router-dom';
import {
  GraduationCap,
  ListTodo,
  FolderGit2,
  TrendingUp,
  ArrowRight,
  LogIn,
  Moon,
  Sun,
  CheckCircle2,
  Github,
  Twitter,
  Linkedin,
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

const features = [
  {
    icon: GraduationCap,
    title: 'Skill Tracking',
    description: 'Track your technical skills with proficiency levels from Beginner to Expert. Visualize your growth over time.',
  },
  {
    icon: ListTodo,
    title: 'Task Management',
    description: 'Create, organize, and prioritize learning tasks. Set due dates, track progress, and never miss a deadline.',
  },
  {
    icon: FolderGit2,
    title: 'Project Tracking',
    description: 'Manage your projects from planning to completion. Track progress, technologies, and link your GitHub repos.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Analytics',
    description: 'Beautiful charts and statistics show your learning activity, task completion, and overall progress at a glance.',
  },
];

const steps = [
  { title: 'Create your account', description: 'Sign up for free and set up your student profile in seconds.' },
  { title: 'Add your skills', description: 'List your technical skills and rate your proficiency level.' },
  { title: 'Track your learning', description: 'Create tasks and log your daily learning activity.' },
  { title: 'Build projects', description: 'Add your projects and track them from start to finish.' },
  { title: 'Monitor your progress', description: 'View analytics and see how far you have come.' },
];

export default function Landing() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">SkillTrack</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <Link to="/login" className="btn-ghost hidden sm:inline-flex">
              Login
            </Link>
            <Link to="/signup" className="btn-primary">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-primary-100 dark:bg-primary-900/30 blur-3xl opacity-60" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-accent-100 dark:bg-accent-900/30 blur-3xl opacity-60" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 dark:bg-primary-700/20 px-4 py-1.5 text-sm font-medium text-primary-700 dark:text-primary-300 mb-6 animate-fade-in">
              <CheckCircle2 className="h-4 w-4" />
              Your complete student learning companion
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white tracking-tight animate-slide-up">
              Build Skills. Track Progress.{' '}
              <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
                Achieve More.
              </span>
            </h1>
            <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto animate-slide-up">
              SkillTrack helps students manage their technical skills, learning tasks and projects in one simple platform.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up">
              <Link to="/signup" className="btn-primary w-full sm:w-auto text-base px-6 py-3">
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/login" className="btn-secondary w-full sm:w-auto text-base px-6 py-3">
                <LogIn className="h-5 w-5" />
                Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Everything you need to grow</h2>
            <p className="mt-3 text-gray-600 dark:text-gray-300">
              Four powerful features to help you stay organized and track your learning journey.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="card card-hover p-6 animate-slide-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-4">
                  <f.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">How it works</h2>
            <p className="mt-3 text-gray-600 dark:text-gray-300">Get started in five simple steps.</p>
          </div>
          <div className="space-y-4">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="flex items-start gap-4 card p-5 animate-slide-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="h-10 w-10 rounded-xl bg-primary-100 dark:bg-primary-700/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-700 dark:text-primary-300 font-bold">{i + 1}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{step.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 p-10 lg:p-14 text-center overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-accent-300/20 blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl lg:text-4xl font-bold text-white">Ready to start tracking?</h2>
              <p className="mt-3 text-white/80 max-w-xl mx-auto">
                Join SkillTrack today and take control of your learning journey.
              </p>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 mt-6 rounded-lg bg-white px-6 py-3 text-base font-semibold text-primary-700 hover:bg-gray-50 transition-colors"
              >
                Create your free account
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-gray-900 dark:text-white">SkillTrack</span>
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                <Github className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              &copy; {new Date().getFullYear()} SkillTrack. Built for students.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
