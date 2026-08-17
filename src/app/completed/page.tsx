'use client';

import React, { useState } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { TaskRow } from '@/components/task/TaskRow';
import { CheckCircle2, Search, Filter } from 'lucide-react';
import { formatMinutes } from '@/lib/utils';

export default function CompletedPage() {
  const { tasks, projects } = useWorkOS();
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const todayStr = new Date().toISOString().split('T')[0];
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

  const filteredTasks = completedTasks.filter((t) => {
    // Project filter
    if (selectedProject !== 'all' && t.projectId !== selectedProject) return false;

    // Search query filter
    if (searchQuery.trim() && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    // Date range filter
    if (filterPeriod === 'today') {
      const cDate = t.completedAt ? new Date(t.completedAt).toISOString().split('T')[0] : '';
      return cDate === todayStr;
    }
    if (filterPeriod === 'week') {
      const cDate = t.completedAt ? new Date(t.completedAt) : new Date(0);
      return cDate >= sevenDaysAgo;
    }
    if (filterPeriod === 'month') {
      const cDate = t.completedAt ? new Date(t.completedAt) : new Date(0);
      return cDate >= thirtyDaysAgo;
    }

    return true;
  });

  const totalTimeSpentMinutes = filteredTasks.reduce(
    (sum, t) => sum + (t.actualMinutes || 0),
    0
  );

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/60 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Completed History <span className="kbd-badge font-normal text-xs text-zinc-400">D</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Review completed work, completed timestamps, and time logged.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
            <span className="text-zinc-500">Tasks Completed: </span>
            <span className="text-emerald-400 font-bold">{filteredTasks.length}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
            <span className="text-zinc-500">Time Spent: </span>
            <span className="text-indigo-400 font-bold">{formatMinutes(totalTimeSpentMinutes)}</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/60">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search completed tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none"
          />
        </div>

        {/* Date Filter Buttons */}
        <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800 text-xs">
          {(['all', 'today', 'week', 'month'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setFilterPeriod(period)}
              className={`px-3 py-1 rounded-md font-medium capitalize transition-colors ${
                filterPeriod === period
                  ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {period}
            </button>
          ))}
        </div>

        {/* Project Selector */}
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 outline-none"
        >
          <option value="all">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.icon} {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-xl p-12 text-center text-xs text-zinc-500">
            Completed work matching your criteria will appear here.
          </div>
        ) : (
          <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-2 divide-y divide-zinc-800/40 opacity-80">
            {filteredTasks.map((t) => (
              <TaskRow key={t.id} task={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
