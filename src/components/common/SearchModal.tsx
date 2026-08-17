'use client';

import React, { useState, useEffect } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { Search, X, Folder, Tag, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { Task, Project, Label } from '@/types';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export function SearchModal() {
  const { isSearchModalOpen, setSearchModalOpen, completeTask, startFocus } = useWorkOS();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ tasks: Task[]; projects: Project[]; labels: Label[] }>({
    tasks: [],
    projects: [],
    labels: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!query.trim()) {
      setResults({ tasks: [], projects: [], labels: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isSearchModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center pt-20 p-4">
      <div className="glass-modal w-full max-w-2xl rounded-xl text-zinc-100 overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-zinc-800/80 flex items-center gap-3">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Type to search tasks, projects, labels, or notes... (e.g. 'cors')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none"
          />
          <button
            onClick={() => setSearchModalOpen(false)}
            className="text-zinc-500 hover:text-zinc-300 p-1 rounded-md hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
          {isLoading && (
            <div className="text-center py-8 text-xs text-zinc-500">Searching...</div>
          )}

          {!isLoading && query.trim() && results.tasks.length === 0 && results.projects.length === 0 && (
            <div className="text-center py-8 text-xs text-zinc-500">
              No results found for &quot;{query}&quot;
            </div>
          )}

          {/* Task Results */}
          {results.tasks.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2 px-1">
                Tasks ({results.tasks.length})
              </h3>
              <div className="space-y-1">
                {results.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => {
                      setSearchModalOpen(false);
                      router.push('/');
                    }}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-zinc-900/80 border border-transparent hover:border-zinc-800 cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-medium text-zinc-200">{task.title}</span>
                      {task.project && (
                        <span className="text-[11px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded flex items-center gap-1">
                          {task.project.icon} {task.project.name}
                        </span>
                      )}
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Project Results */}
          {results.projects.length > 0 && (
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2 px-1">
                Projects ({results.projects.length})
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {results.projects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => {
                      setSearchModalOpen(false);
                      router.push(`/projects/${project.id}`);
                    }}
                    className="p-3 rounded-lg bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 cursor-pointer transition-all flex items-center gap-3"
                  >
                    <span className="text-xl">{project.icon}</span>
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-200">{project.name}</h4>
                      <p className="text-[10px] text-zinc-500 truncate">{project.description || 'Project'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-zinc-800/80 bg-zinc-950/80 text-[11px] text-zinc-500 flex items-center justify-between">
          <span>Search fuzzy matches across all entities</span>
          <span>Press <kbd className="kbd-badge">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
