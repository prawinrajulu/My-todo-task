import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { PriorityLevel } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMinutes(minutes: number = 0): string {
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function getPriorityBadge(priority: PriorityLevel) {
  switch (priority) {
    case 'urgent':
      return { label: 'Urgent', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' };
    case 'high':
      return { label: 'High', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
    case 'medium':
      return { label: 'Medium', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' };
    case 'low':
      return { label: 'Low', color: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' };
    default:
      return null;
  }
}

export function formatDateLabel(dueDate?: string | null): string {
  if (!dueDate) return '';
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  if (dueDate === today) return 'Today';
  if (dueDate === yesterday) return 'Overdue';
  if (dueDate === tomorrow) return 'Tomorrow';

  const d = new Date(dueDate + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
