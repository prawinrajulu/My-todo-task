export type TaskStatus = 'inbox' | 'todo' | 'in_progress' | 'completed' | 'cancelled';
export type PriorityLevel = 'none' | 'low' | 'medium' | 'high' | 'urgent';

export interface Project {
  id: string;
  name: string;
  icon: string;
  description?: string | null;
  color: string;
  status: string;
  sortOrder: number;
  taskCount?: number;
  completedCount?: number;
  progressPercentage?: number;
}

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  sortOrder: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface TaskLabel {
  taskId: string;
  labelId: string;
  label: Label;
}

export interface Task {
  id: string;
  userId: string;
  projectId?: string | null;
  project?: Project | null;
  parentTaskId?: string | null;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: PriorityLevel;
  dueDate?: string | null;
  dueTime?: string | null;
  startDate?: string | null;
  estimatedMinutes?: number | null;
  actualMinutes?: number | null;
  recurrenceRule?: string | null;
  notes?: string | null;
  subtasks?: Subtask[];
  labels?: TaskLabel[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
}

export interface ReportMetrics {
  today: {
    completed: number;
    remaining: number;
  };
  weekly: {
    completedCount: number;
    createdCount: number;
    overdueCount: number;
    timeSpentMinutes: number;
    mostActiveProject: string;
  };
  projects: {
    id: string;
    name: string;
    icon: string;
    color: string;
    total: number;
    completed: number;
    percentage: number;
  }[];
}
