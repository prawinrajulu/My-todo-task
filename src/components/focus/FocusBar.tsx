'use client';

import React from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { Play, Pause, CheckCircle2, Zap } from 'lucide-react';
import { getPriorityBadge } from '@/lib/utils';

export function FocusBar() {
  const { activeFocusTask, focusTimerSeconds, pauseFocus, completeTask, isFocusing } = useWorkOS();

  if (!activeFocusTask || !isFocusing) return null;

  const priorityBadge = getPriorityBadge(activeFocusTask.priority);

  const formatTimer = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div className="bg-indigo-950/40 border-y border-indigo-500/30 px-6 py-3 flex items-center justify-between shadow-glow transition-all">
      <div className="flex items-center gap-4">
        <div className="h-9 w-9 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Zap className="w-5 h-5 animate-pulse" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold tracking-wider text-amber-400 uppercase">
              CURRENT FOCUS TASK
            </span>
            {activeFocusTask.project && (
              <span className="text-xs text-zinc-400 font-medium flex items-center gap-1">
                • {activeFocusTask.project.icon} {activeFocusTask.project.name}
              </span>
            )}
            {priorityBadge && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded border font-semibold ${priorityBadge.color}`}>
                {priorityBadge.label}
              </span>
            )}
          </div>
          <h2 className="text-sm font-semibold text-zinc-100 mt-0.5">
            {activeFocusTask.title}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right font-mono text-base font-bold text-amber-300 bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/20">
          {formatTimer(focusTimerSeconds)}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => pauseFocus(activeFocusTask.id)}
            className="h-8 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium flex items-center gap-1.5 border border-zinc-700 transition-colors"
          >
            <Pause className="w-3.5 h-3.5 text-amber-400" />
            Pause
          </button>

          <button
            onClick={() => completeTask(activeFocusTask.id)}
            className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Complete
          </button>
        </div>
      </div>
    </div>
  );
}
