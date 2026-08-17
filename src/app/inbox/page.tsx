'use client';

import React, { useState } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { TaskRow } from '@/components/task/TaskRow';
import { Inbox, Plus, Sparkles, ArrowRight } from 'lucide-react';

export default function InboxPage() {
  const { tasks, createTask } = useWorkOS();
  const [quickInput, setQuickInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inboxTasks = tasks.filter((t) => t.status === 'inbox');

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    setIsSubmitting(true);
    try {
      await createTask({
        title: quickInput.trim(),
        status: 'inbox',
      });
      setQuickInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800/60 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <Inbox className="w-5 h-5 text-indigo-400" /> Inbox 
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Capture thoughts, ideas, and tasks quickly before organizing them into projects.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          {inboxTasks.length} items
        </span>
      </div>

      {/* Fast Quick-Add Field */}
      <form onSubmit={handleQuickAdd} className="relative">
        <input
          type="text"
          placeholder="I remembered something... (e.g. 'Ask faculty about project review') — Press Enter to capture"
          value={quickInput}
          onChange={(e) => setQuickInput(e.target.value)}
          className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all shadow-inner"
        />
        <button
          type="submit"
          disabled={isSubmitting || !quickInput.trim()}
          className="absolute right-2 top-2 bottom-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-40 transition-colors flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Capture
        </button>
      </form>

      {/* Task List */}
      <div className="space-y-3">
        {inboxTasks.length === 0 ? (
          <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-xl p-12 text-center space-y-3">
            <Inbox className="w-10 h-10 text-zinc-600 mx-auto" />
            <h3 className="text-sm font-semibold text-zinc-300">Nothing here yet.</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Capture anything you don&apos;t want to forget. You can organize items with projects and due dates later.
            </p>
          </div>
        ) : (
          <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-2 divide-y divide-zinc-800/40">
            {inboxTasks.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
