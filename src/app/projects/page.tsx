'use client';

import React, { useState } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import Link from 'next/link';
import { FolderKanban, Plus, ArrowRight, CheckCircle2, ListTodo } from 'lucide-react';

export default function ProjectsPage() {
  const { projects, createProject } = useWorkOS();
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366f1');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await createProject({ name, icon, description, color });
      setName('');
      setDescription('');
      setIsCreating(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800/60 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-indigo-400" /> Projects ({projects.length}) <span className="kbd-badge font-normal text-xs text-zinc-400">P</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Major areas of work, academics, software engineering, and goals.
          </p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* New Project Inline Form */}
      {isCreating && (
        <form onSubmit={handleCreate} className="glass-panel p-5 rounded-xl border border-indigo-500/30 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Create New Project</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Icon (e.g. 🚀)"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 outline-none"
            />
            <input
              type="text"
              placeholder="Project Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 outline-none"
            />
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 w-full bg-zinc-900 border border-zinc-800 rounded-lg cursor-pointer p-1"
            />
          </div>
          <input
            type="text"
            placeholder="Short description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500"
            >
              Save Project
            </button>
          </div>
        </form>
      )}

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((p) => {
          const total = p.taskCount || 0;
          const completed = p.completedCount || 0;
          const pct = p.progressPercentage || 0;

          return (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="group glass-panel p-5 rounded-xl border border-zinc-800/80 hover:border-zinc-700 transition-all flex flex-col justify-between space-y-4 hover:shadow-glow"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl p-2 rounded-lg bg-zinc-900/80 border border-zinc-800">
                    {p.icon}
                  </span>
                  <span className="text-xs font-bold text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-full border border-zinc-800">
                    {pct}%
                  </span>
                </div>

                <h3 className="text-base font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors mt-3">
                  {p.name}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 mt-1 min-h-[32px]">
                  {p.description || 'No description provided.'}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                {/* Progress Bar */}
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: p.color || '#6366f1' }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="flex items-center gap-1">
                    <ListTodo className="w-3 h-3" /> {total} tasks
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" /> {completed} done
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
