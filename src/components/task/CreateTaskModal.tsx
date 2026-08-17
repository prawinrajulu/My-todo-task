'use client';

import React, { useState } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { X, Calendar, Clock, Folder, Tag, AlertCircle, Plus, Sparkles } from 'lucide-react';
import { PriorityLevel } from '@/types';

export function CreateTaskModal() {
  const { isCreateModalOpen, setCreateModalOpen, createTask, projects } = useWorkOS();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('none');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [labelsInput, setLabelsInput] = useState('');
  const [recurrenceRule, setRecurrenceRule] = useState('');
  const [subtasksInput, setSubtasksInput] = useState<string[]>(['']);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCreateModalOpen) return null;

  const handleSubtaskChange = (index: number, val: string) => {
    const next = [...subtasksInput];
    next[index] = val;
    setSubtasksInput(next);
  };

  const addSubtaskField = () => {
    setSubtasksInput((prev) => [...prev, '']);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const labels = labelsInput
        .split(/[\s,]+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      const subtasks = subtasksInput
        .map((st) => st.trim())
        .filter((st) => st.length > 0);

      await createTask({
        title: title.trim(),
        description: description.trim(),
        projectId: projectId || null,
        priority,
        dueDate: dueDate || null,
        dueTime: dueTime || null,
        estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : 0,
        labels,
        subtasks,
        recurrenceRule: recurrenceRule || null,
      });

      // Reset form
      setTitle('');
      setDescription('');
      setProjectId('');
      setPriority('none');
      setDueDate('');
      setDueTime('');
      setEstimatedMinutes('');
      setLabelsInput('');
      setRecurrenceRule('');
      setSubtasksInput(['']);
      setCreateModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-modal w-full max-w-xl rounded-xl p-6 text-zinc-100 relative animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-semibold text-zinc-100">Create Task</h2>
          </div>
          <button
            onClick={() => setCreateModalOpen(false)}
            className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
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
            <input
              type="text"
              autoFocus
              placeholder="Task title (e.g., Fix LostnFound CORS issue)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              placeholder="Description or notes (optional)"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none resize-none transition-colors"
            />
          </div>

          {/* Quick Date Presets */}
          <div>
            <label className="text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-zinc-500" /> Quick Date Presets
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setDueDate(new Date().toISOString().split('T')[0])}
                className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-[11px] text-zinc-300 transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1);
                  setDueDate(d.toISOString().split('T')[0]);
                }}
                className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-[11px] text-zinc-300 transition-colors"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 7);
                  setDueDate(d.toISOString().split('T')[0]);
                }}
                className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 text-[11px] text-zinc-300 transition-colors"
              >
                Next Week
              </button>
            </div>
          </div>

          {/* Grid of Optional Metadata */}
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
              <label className="text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zinc-500" />
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              />
            </div>

            {/* Due Time */}
            <div>
              <label className="text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-zinc-500" />
                Due Time
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              />
            </div>

            {/* Est Minutes */}
            <div>
              <label className="block text-[11px] text-zinc-400 font-medium mb-1">Est. Duration (mins)</label>
              <input
                type="number"
                placeholder="e.g. 45"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              />
            </div>

            {/* Recurrence */}
            <div>
              <label className="block text-[11px] text-zinc-400 font-medium mb-1">Recurrence</label>
              <select
                value={recurrenceRule}
                onChange={(e) => setRecurrenceRule(e.target.value)}
                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
              >
                <option value="">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          {/* Labels */}
          <div>
            <label className="text-[11px] text-zinc-400 font-medium mb-1 flex items-center gap-1">
              <Tag className="w-3 h-3 text-zinc-500" />
              Labels (separated by spaces)
            </label>
            <input
              type="text"
              placeholder="#exam #coding #bug"
              value={labelsInput}
              onChange={(e) => setLabelsInput(e.target.value)}
              className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
            />
          </div>

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] text-zinc-400 font-medium">Subtasks</label>
              <button
                type="button"
                onClick={addSubtaskField}
                className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Subtask
              </button>
            </div>
            <div className="space-y-1.5 max-h-28 overflow-y-auto">
              {subtasksInput.map((st, i) => (
                <input
                  key={i}
                  type="text"
                  placeholder={`Subtask ${i + 1}`}
                  value={st}
                  onChange={(e) => handleSubtaskChange(i, e.target.value)}
                  className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3 py-1 text-xs text-zinc-200 outline-none"
                />
              ))}
            </div>
          </div>

          {/* Footer Submit Buttons */}
          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4 mt-4">
            <span className="text-[11px] text-zinc-500">
              Press <kbd className="kbd-badge">Enter</kbd> to save, <kbd className="kbd-badge">Esc</kbd> to cancel
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm transition-colors"
              >
                {isSubmitting ? 'Saving...' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
