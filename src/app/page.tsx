'use client';

import React, { useState, useEffect } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { TaskRow } from '@/components/task/TaskRow';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Zap,
  AlertCircle,
  TrendingUp,
  Sparkles,
  Plus,
} from 'lucide-react';
import { Task } from '@/types';
import { formatMinutes } from '@/lib/utils';

export default function TodayPage() {
  const { tasks, activeFocusTask, setCreateModalOpen, user } = useWorkOS();
  const [greeting, setGreeting] = useState('Good evening');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Filter tasks
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && t.dueDate < todayStr && t.status !== 'completed' && t.status !== 'cancelled'
  );

  const todayTasks = tasks.filter(
    (t) =>
      (t.dueDate === todayStr || t.status === 'in_progress') &&
      t.status !== 'completed' &&
      t.status !== 'cancelled'
  );

  const completedTodayTasks = tasks.filter(
    (t) =>
      t.status === 'completed' &&
      t.completedAt &&
      new Date(t.completedAt).toISOString().split('T')[0] === todayStr
  );

  const upcomingDeadlines = tasks.filter(
    (t) => t.dueDate && t.dueDate > todayStr && t.status !== 'completed' && t.status !== 'cancelled'
  ).slice(0, 3);

  // Sorting helper: Urgent -> High -> Medium -> Low -> None
  const priorityWeight: Record<string, number> = {
    urgent: 5,
    high: 4,
    medium: 3,
    low: 2,
    none: 1,
  };

  const sortTasks = (taskList: Task[]) => {
    return [...taskList].sort((a, b) => {
      const weightA = priorityWeight[a.priority] || 1;
      const weightB = priorityWeight[b.priority] || 1;
      if (weightA !== weightB) return weightB - weightA;
      if (a.dueTime && b.dueTime) return a.dueTime.localeCompare(b.dueTime);
      return 0;
    });
  };

  const sortedOverdue = sortTasks(overdueTasks);
  const sortedToday = sortTasks(todayTasks);

  const totalTodayCount = todayTasks.length + completedTodayTasks.length + overdueTasks.length;
  const progressPct =
    totalTodayCount > 0 ? Math.round((completedTodayTasks.length / totalTodayCount) * 100) : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/60 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
            {greeting}, {user?.name || 'User'} <span className="kbd-badge font-normal text-xs text-zinc-400">T</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Here&apos;s what needs your attention today.</p>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2 text-xs">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-zinc-300 font-medium">{currentDateFormatted}</span>
          </div>

          <div className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2 text-xs">
            <span className="text-zinc-500">Remaining:</span>
            <span className="text-amber-400 font-bold">{sortedToday.length + sortedOverdue.length}</span>
          </div>

          <div className="px-3.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center gap-2 text-xs">
            <span className="text-zinc-500">Completed:</span>
            <span className="text-emerald-400 font-bold">{completedTodayTasks.length}</span>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT WORK AREA (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* OVERDUE SECTION */}
          {sortedOverdue.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Overdue ({sortedOverdue.length})
                </h2>
              </div>
              <div className="bg-zinc-900/30 border border-rose-500/20 rounded-xl p-2 divide-y divide-zinc-800/30">
                {sortedOverdue.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </div>
            </div>
          )}

          {/* TODAY TASKS SECTION */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Today&apos;s Tasks ({sortedToday.length})
              </h2>
              <button
                onClick={() => setCreateModalOpen(true)}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Task
              </button>
            </div>

            {sortedToday.length === 0 ? (
              <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-8 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-80" />
                <h3 className="text-sm font-semibold text-zinc-200">You&apos;re all caught up.</h3>
                <p className="text-xs text-zinc-500">
                  No tasks due today. Enjoy your progress or capture new tasks.
                </p>
              </div>
            ) : (
              <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-2 space-y-1">
                {sortedToday.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </div>
            )}
          </div>

          {/* COMPLETED TODAY SECTION */}
          {completedTodayTasks.length > 0 && (
            <div className="space-y-3 pt-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5 px-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Completed Today ({completedTodayTasks.length})
              </h2>
              <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-2 space-y-1 opacity-70">
                {completedTodayTasks.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SECONDARY PANEL (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Focus Card */}
          <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> Current Focus
              </span>
              {activeFocusTask && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              )}
            </div>

            {activeFocusTask ? (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-zinc-100">{activeFocusTask.title}</h3>
                {activeFocusTask.project && (
                  <div className="text-xs text-zinc-400 flex items-center gap-1">
                    <span>{activeFocusTask.project.icon}</span>
                    <span>{activeFocusTask.project.name}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 italic">
                No active focus session. Click &quot;Start&quot; on any task to focus.
              </p>
            )}
          </div>

          {/* Today's Progress Summary */}
          <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> Today&apos;s Progress
              </h3>
              <span className="text-xs font-bold text-indigo-400">{progressPct}%</span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs pt-1">
              <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800">
                <div className="text-zinc-500 text-[10px]">DONE</div>
                <div className="text-emerald-400 font-bold text-sm mt-0.5">{completedTodayTasks.length}</div>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800">
                <div className="text-zinc-500 text-[10px]">REMAINING</div>
                <div className="text-amber-400 font-bold text-sm mt-0.5">{sortedToday.length + sortedOverdue.length}</div>
              </div>
            </div>
          </div>

          {/* Upcoming Deadlines Widget */}
          {upcomingDeadlines.length > 0 && (
            <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" /> Upcoming Deadlines
              </h3>
              <div className="space-y-2.5">
                {upcomingDeadlines.map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300 font-medium truncate max-w-[170px]">{t.title}</span>
                    <span className="text-[11px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                      {t.dueDate}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
