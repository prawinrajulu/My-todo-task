'use client';

import React from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { TaskRow } from '@/components/task/TaskRow';
import { Clock, Calendar } from 'lucide-react';

export default function UpcomingPage() {
  const { tasks } = useWorkOS();

  const todayStr = new Date().toISOString().split('T')[0];

  const tomorrow = new Date(Date.now() + 86400000);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const endOfWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const endOfNextWeek = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];

  const upcomingTasks = tasks.filter(
    (t) => t.dueDate && t.dueDate > todayStr && t.status !== 'completed' && t.status !== 'cancelled'
  );

  const tomorrowGroup = upcomingTasks.filter((t) => t.dueDate === tomorrowStr);
  const thisWeekGroup = upcomingTasks.filter(
    (t) => t.dueDate! > tomorrowStr && t.dueDate! <= endOfWeek
  );
  const nextWeekGroup = upcomingTasks.filter(
    (t) => t.dueDate! > endOfWeek && t.dueDate! <= endOfNextWeek
  );
  const laterGroup = upcomingTasks.filter((t) => t.dueDate! > endOfNextWeek);

  const renderSection = (title: string, taskList: typeof upcomingTasks, badgeColor: string) => {
    if (taskList.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${badgeColor}`} />
            {title} ({taskList.length})
          </h2>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-2 divide-y divide-zinc-800/40">
          {taskList.map((t) => (
            <TaskRow key={t.id} task={t} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="border-b border-zinc-800/60 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" /> Upcoming Timeline <span className="kbd-badge font-normal text-xs text-zinc-400">U</span>
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Future tasks organized chronologically by schedule window.
        </p>
      </div>

      {upcomingTasks.length === 0 ? (
        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-xl p-12 text-center space-y-3">
          <Calendar className="w-10 h-10 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-semibold text-zinc-300">No upcoming tasks scheduled.</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Set due dates when creating tasks to see your schedule timeline here.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {renderSection('Tomorrow', tomorrowGroup, 'bg-indigo-400')}
          {renderSection('This Week', thisWeekGroup, 'bg-amber-400')}
          {renderSection('Next Week', nextWeekGroup, 'bg-emerald-400')}
          {renderSection('Later', laterGroup, 'bg-zinc-500')}
        </div>
      )}
    </div>
  );
}
