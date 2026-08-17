'use client';

import React, { useState } from 'react';
import { Task } from '@/types';
import { useWorkOS } from '@/context/WorkOSContext';
import {
  CheckCircle2,
  Circle,
  Play,
  Pause,
  Clock,
  Tag,
  Trash2,
  ChevronDown,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import { cn, getPriorityBadge, formatDateLabel, formatMinutes } from '@/lib/utils';

interface TaskRowProps {
  task: Task;
  onEdit?: (task: Task) => void;
}

export function TaskRow({ task, onEdit }: TaskRowProps) {
  const { completeTask, startFocus, pauseFocus, deleteTask, updateTask, activeFocusTask, setEditingTask } = useWorkOS();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleEditClick = () => {
    if (onEdit) {
      onEdit(task);
    } else {
      setEditingTask(task);
    }
  };

  const priorityBadge = getPriorityBadge(task.priority);
  const isCompleted = task.status === 'completed';
  const isCurrentFocus = activeFocusTask?.id === task.id;
  const dateLabel = formatDateLabel(task.dueDate);

  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  const toggleSubtask = async (subtaskId: string, currentCompleted: boolean) => {
    const updatedSubtasks = subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !currentCompleted } : s
    );
    await updateTask(task.id, { subtasks: updatedSubtasks });
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'task-row group border-b border-zinc-800/40 py-2.5 px-3 rounded-lg flex flex-col gap-2 transition-all',
        isCurrentFocus ? 'bg-indigo-950/20 border-indigo-500/30' : '',
        isCompleted ? 'opacity-60 bg-zinc-950/40' : ''
      )}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Left: Checkbox & Title */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <button
            onClick={() => completeTask(task.id)}
            className="mt-0.5 text-zinc-500 hover:text-emerald-400 transition-colors shrink-0"
            title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-500/10" />
            ) : (
              <Circle className="w-4 h-4 hover:stroke-indigo-400" />
            )}
          </button>

          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                onClick={handleEditClick}
                className={cn(
                  'text-sm font-medium cursor-pointer transition-colors hover:text-indigo-300',
                  isCompleted ? 'line-through text-zinc-500' : 'text-zinc-200'
                )}
              >
                {task.title}
              </span>

              {/* Subtasks expand toggle */}
              {subtasks.length > 0 && (
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="text-[11px] text-zinc-500 hover:text-zinc-300 flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                >
                  {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                  {completedSubtasks}/{subtasks.length}
                </button>
              )}
            </div>

            {/* Task Metadata Row */}
            <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-500 flex-wrap">
              {/* Project Badge */}
              {task.project && (
                <span className="flex items-center gap-1 font-medium text-zinc-400">
                  <span>{task.project.icon}</span>
                  <span>{task.project.name}</span>
                </span>
              )}

              {task.project && (priorityBadge || dateLabel) && <span>·</span>}

              {/* Priority */}
              {priorityBadge && (
                <span className={cn('px-1.5 py-0.2 rounded border text-[10px] font-semibold', priorityBadge.color)}>
                  {priorityBadge.label}
                </span>
              )}

              {/* Due Date & Time */}
              {dateLabel && (
                <span className={cn('flex items-center gap-1', dateLabel === 'Overdue' ? 'text-rose-400 font-semibold' : 'text-zinc-400')}>
                  <Clock className="w-3 h-3" />
                  {dateLabel} {task.dueTime ? `at ${task.dueTime}` : ''}
                </span>
              )}

              {/* Estimated / Actual Time */}
              {(task.estimatedMinutes || task.actualMinutes) ? (
                <span className="text-zinc-500">
                  {task.actualMinutes ? `${formatMinutes(task.actualMinutes)} spent` : ''}
                  {task.estimatedMinutes ? ` (est. ${formatMinutes(task.estimatedMinutes)})` : ''}
                </span>
              ) : null}

              {/* Labels */}
              {task.labels && task.labels.length > 0 && (
                <div className="flex items-center gap-1">
                  {task.labels.map((tl) => (
                    <span key={tl.labelId} className="text-indigo-400/80 bg-indigo-500/10 px-1.5 py-0.2 rounded text-[10px]">
                      #{tl.label.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {!isCompleted && (
            <button
              onClick={() => (isCurrentFocus ? pauseFocus(task.id) : startFocus(task.id))}
              className={cn(
                'h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all',
                isCurrentFocus
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
              )}
            >
              {isCurrentFocus ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Start</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={handleEditClick}
            className="h-7 w-7 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 flex items-center justify-center transition-colors"
            title="Edit task"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => deleteTask(task.id)}
            className="h-7 w-7 rounded-md hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Subtasks Accordion View */}
      {isExpanded && subtasks.length > 0 && (
        <div className="ml-7 mt-1 pl-3 border-l-2 border-zinc-800/80 space-y-1.5">
          {subtasks.map((st) => (
            <div key={st.id} className="flex items-center gap-2 text-xs">
              <button
                onClick={() => toggleSubtask(st.id, st.completed)}
                className="text-zinc-500 hover:text-emerald-400"
              >
                {st.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Circle className="w-3.5 h-3.5" />
                )}
              </button>
              <span className={cn('text-zinc-300', st.completed ? 'line-through text-zinc-500' : '')}>
                {st.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
