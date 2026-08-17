'use client';

import React, { useState, useEffect } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { Task, PriorityLevel } from '@/types';
import {
  X,
  Calendar,
  Clock,
  Tag,
  AlertCircle,
  Plus,
  Trash2,
  CheckCircle2,
  Play,
  Pause,
  Edit3,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function EditTaskModal() {
  const { editingTask, setEditingTask, updateTask, deleteTask, startFocus, pauseFocus, completeTask, activeFocusTask, projects } = useWorkOS();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('none');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [labelsInput, setLabelsInput] = useState('');
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setProjectId(editingTask.projectId || '');
      setPriority(editingTask.priority || 'none');
      setDueDate(editingTask.dueDate || '');
      setDueTime(editingTask.dueTime || '');
      setEstimatedMinutes(editingTask.estimatedMinutes ? String(editingTask.estimatedMinutes) : '');
      
      const labelNames = editingTask.labels?.map((tl) => tl.label?.name || '').filter(Boolean) || [];
      setLabelsInput(labelNames.map((l) => `#${l}`).join(' '));

      setSubtasks(editingTask.subtasks ? editingTask.subtasks.map(st => ({ ...st })) : []);
      setError('');
    }
  }, [editingTask]);

  if (!editingTask) return null;

  const isCompleted = editingTask.status === 'completed';
  const isCurrentFocus = activeFocusTask?.id === editingTask.id;

  const handleQuickDate = (type: 'today' | 'tomorrow' | 'nextWeek' | 'clear') => {
    if (type === 'clear') {
      setDueDate('');
      return;
    }
    const d = new Date();
    if (type === 'tomorrow') d.setDate(d.getDate() + 1);
    if (type === 'nextWeek') d.setDate(d.getDate() + 7);
    setDueDate(d.toISOString().split('T')[0]);
  };

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { id: `temp-${Date.now()}`, title: newSubtaskTitle.trim(), completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const handleDeleteSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title cannot be empty');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const labels = labelsInput
        .split(/[\s,]+/)
        .map((l) => l.replace(/^#/, '').trim())
        .filter((l) => l.length > 0);

      const subtasksData = subtasks
        .map((st) => ({ title: st.title.trim(), completed: st.completed }))
        .filter((st) => st.title.length > 0);

      await updateTask(editingTask.id, {
        title: title.trim(),
        description: description.trim(),
        projectId: projectId || null,
        priority,
        dueDate: dueDate || null,
        dueTime: dueTime || null,
        estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : 0,
        labels,
        subtasks: subtasksData,
      });

      setEditingTask(null);
    } catch (err: any) {
      setError(err.message || 'Failed to update task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(editingTask.id);
      setEditingTask(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-modal w-full max-w-xl rounded-xl p-6 text-zinc-100 relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-semibold text-zinc-100">Edit Task</h2>
          </div>

          <div className="flex items-center gap-2">
            {!isCompleted && (
              <button
                type="button"
                onClick={() => (isCurrentFocus ? pauseFocus(editingTask.id) : startFocus(editingTask.id))}
                className={cn(
                  'h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors',
                  isCurrentFocus
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                )}
              >
                {isCurrentFocus ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                    <span>Focusing</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Focus</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => completeTask(editingTask.id)}
              className={cn(
                'h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors',
                isCompleted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
              )}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditingTask(null)}
              className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-800 transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-[11px] text-zinc-400 font-medium mb-1">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2 text-sm text-zinc-100 outline-none transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[11px] text-zinc-400 font-medium mb-1">Description & Notes</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add extra context or notes..."
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none resize-none transition-colors"
            />
          </div>

          {/* Quick Date Selection */}
          <div>
            <label className="text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-zinc-500" /> Quick Date Presets
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleQuickDate('today')}
                className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-[11px] text-zinc-300 transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleQuickDate('tomorrow')}
                className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-[11px] text-zinc-300 transition-colors"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => handleQuickDate('nextWeek')}
                className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-[11px] text-zinc-300 transition-colors"
              >
                Next Week
              </button>
              <button
                type="button"
                onClick={() => handleQuickDate('clear')}
                className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 text-[11px] text-zinc-400 hover:text-rose-400 transition-colors"
              >
                No Date
              </button>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Project */}
            <div>
              <label className="block text-[11px] text-zinc-400 font-medium mb-1">Project</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              >
                <option value="">No Project (Inbox)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.icon} {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-[11px] text-zinc-400 font-medium mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              >
                <option value="none">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-[11px] text-zinc-400 font-medium mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              />
            </div>

            {/* Due Time */}
            <div>
              <label className="block text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-zinc-500" /> Due Time
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              />
            </div>
          </div>

          {/* Labels */}
          <div>
            <label className="text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
              <Tag className="w-3 h-3 text-zinc-500" /> Labels (separated by spaces)
            </label>
            <input
              type="text"
              placeholder="#exam #bug #internship"
              value={labelsInput}
              onChange={(e) => setLabelsInput(e.target.value)}
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
            />
          </div>

          {/* Subtasks Management */}
          <div>
            <label className="block text-[11px] text-zinc-400 font-medium mb-1">Subtasks Checklist</label>
            
            <div className="space-y-1.5 mb-2 max-h-32 overflow-y-auto">
              {subtasks.map((st) => (
                <div key={st.id} className="flex items-center justify-between gap-2 p-1.5 rounded bg-zinc-900/60 border border-zinc-800">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={st.completed}
                      onChange={() => handleToggleSubtask(st.id)}
                      className="rounded border-zinc-700 bg-zinc-800 text-indigo-600 accent-indigo-600"
                    />
                    <span className={cn('text-xs text-zinc-200 truncate', st.completed ? 'line-through text-zinc-500' : '')}>
                      {st.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSubtask(st.id)}
                    className="text-zinc-500 hover:text-rose-400 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="New subtask item..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-2.5 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4 mt-4">
            <button
              type="button"
              onClick={handleDelete}
              className="px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-medium text-rose-400 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="px-3.5 py-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm transition-colors"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
