import { Edit2, Trash2, Code } from 'lucide-react';
import ProgressBar from '@/components/ui/ProgressBar';
import Badge from '@/components/ui/Badge';
import { proficiencyToLevel, type Skill } from '@/types';

const levelColors: Record<string, 'primary' | 'success' | 'warning' | 'error' | 'accent' | 'gray'> = {
  Beginner: 'gray',
  Intermediate: 'accent',
  Advanced: 'primary',
  Expert: 'success',
};

export default function SkillCard({
  skill,
  onEdit,
  onDelete,
}: {
  skill: Skill;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const level = proficiencyToLevel(skill.proficiency);

  return (
    <div className="card card-hover p-5 group animate-slide-up">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-700/20 flex items-center justify-center">
            <Code className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">{skill.skill_name}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">{skill.category}</p>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-700/20 transition-colors"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg text-gray-400 hover:text-error-600 hover:bg-error-50 dark:hover:bg-error-700/20 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">Progress</span>
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{skill.proficiency}%</span>
        </div>
        <ProgressBar value={skill.proficiency} />
      </div>

      <div className="mt-3">
        <Badge variant={levelColors[level]}>{level}</Badge>
      </div>
    </div>
  );
}
