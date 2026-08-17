'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useWorkOS } from '@/context/WorkOSContext';
import { TaskRow } from '@/components/task/TaskRow';
import { Task } from '@/types';
import { FolderKanban, Plus, CheckCircle2, Clock, Play } from 'lucide-react';

export default function ProjectDetailsPage() {
  const params = useParams();
  const projectId = params?.id as string;
  const { setCreateModalOpen, tasks } = useWorkOS();

  const [projectData, setProjectData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProjectDetails = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      if (res.ok) {
        const data = await res.json();
        setProjectData(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchProjectDetails();
    }
  }, [projectId, tasks]);

  if (isLoading) {
    return <div className="p-8 text-center text-xs text-zinc-500">Loading project...</div>;
  }

  if (!projectData) {
    return <div className="p-8 text-center text-xs text-rose-400">Project not found</div>;
  }

  const { sections, progressPercentage, totalTasks, completedTasks } = projectData;

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Project Header */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
              {projectData.icon}
            </span>
            <div>
              <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
                {projectData.name} <span className="kbd-badge font-normal text-xs text-zinc-400">P</span>
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                {projectData.description || 'Project Workspace'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs text-zinc-500">Overall Progress</div>
              <div className="text-lg font-bold text-indigo-400">{progressPercentage}%</div>
            </div>

            <button
              onClick={() => setCreateModalOpen(true)}
              className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Task
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${progressPercentage}%`, backgroundColor: projectData.color || '#6366f1' }}
          />
        </div>
      </div>

      {/* Task Sections */}
      <div className="space-y-8">
        {/* IN PROGRESS */}
        {sections.inProgress && sections.inProgress.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 px-1">
              <Play className="w-3.5 h-3.5" /> In Progress ({sections.inProgress.length})
            </h2>
            <div className="bg-zinc-900/40 border border-amber-500/20 rounded-xl p-2 divide-y divide-zinc-800/40">
              {sections.inProgress.map((t: Task) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </div>
          </div>
        )}

        {/* NEXT / TODO */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 px-1">
            <Clock className="w-3.5 h-3.5 text-indigo-400" /> Next / Todo ({sections.next?.length || 0})
          </h2>
          {sections.next && sections.next.length > 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-2 divide-y divide-zinc-800/40">
              {sections.next.map((t: Task) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-zinc-900/20 border border-zinc-800/40 text-center text-xs text-zinc-500">
              No active tasks remaining in this project.
            </div>
          )}
        </div>

        {/* COMPLETED */}
        {sections.completed && sections.completed.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-zinc-800/60">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5 px-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Completed ({sections.completed.length})
            </h2>
            <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-2 space-y-1 opacity-75">
              {sections.completed.map((t: Task) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
