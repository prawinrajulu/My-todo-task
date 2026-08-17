'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, CheckCircle2, Clock, AlertCircle, FolderKanban, Zap } from 'lucide-react';
import { ReportMetrics } from '@/types';
import { formatMinutes } from '@/lib/utils';

export default function ReportsPage() {
  const [metrics, setMetrics] = useState<ReportMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        setMetrics(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <div className="p-8 text-center text-xs text-zinc-500">Loading metrics...</div>;
  }

  if (!metrics) {
    return <div className="p-8 text-center text-xs text-rose-400">Failed to load reports</div>;
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-800/60 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" /> Productivity Insights & Accomplishments <span className="kbd-badge font-normal text-xs text-zinc-400">R</span>
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          A clear summary of completed work, focus time logged, and project momentum.
        </p>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Completed (This Week)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">{metrics.weekly.completedCount}</div>
          <div className="text-[11px] text-zinc-500">Tasks finished in last 7 days</div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Focus Time Logged</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">
            {formatMinutes(metrics.weekly.timeSpentMinutes)}
          </div>
          <div className="text-[11px] text-zinc-500">Active working session time</div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Most Active Area</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-zinc-100 truncate">{metrics.weekly.mostActiveProject}</div>
          <div className="text-[11px] text-zinc-500">Top completion momentum</div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Overdue Tasks</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400">{metrics.weekly.overdueCount}</div>
          <div className="text-[11px] text-zinc-500">Requires schedule attention</div>
        </div>
      </div>

      {/* Project Progress Breakdown */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-indigo-400" /> Project Completion Progress
          </h2>
          <span className="text-xs text-zinc-500">{metrics.projects.length} Active Projects</span>
        </div>

        <div className="space-y-4">
          {metrics.projects.map((p) => (
            <div key={p.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-base">{p.icon}</span>
                  <span className="font-semibold text-zinc-200">{p.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500 text-[11px]">
                    {p.completed} of {p.total} tasks
                  </span>
                  <span className="font-bold text-indigo-400">{p.percentage}%</span>
                </div>
              </div>

              <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${p.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
