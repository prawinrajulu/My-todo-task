'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWorkOS } from '@/context/WorkOSContext';
import {
  Inbox,
  Calendar,
  Clock,
  FolderKanban,
  CheckCircle2,
  BarChart3,
  Settings,
  Plus,
  Search,
  Sparkles,
  Zap,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();
  const { user, tasks, setCreateModalOpen, setSearchModalOpen, isFocusing, logout } = useWorkOS();

  const todayStr = new Date().toISOString().split('T')[0];

  const inboxCount = tasks.filter((t) => t.status === 'inbox').length;
  const todayCount = tasks.filter(
    (t) =>
      (t.dueDate === todayStr || t.status === 'in_progress' || (t.dueDate && t.dueDate < todayStr && t.status !== 'completed'))
  ).length;

  const navItems = [
    {
      name: 'Inbox',
      href: '/inbox',
      icon: Inbox,
      badge: inboxCount > 0 ? inboxCount : null,
      kbd: 'I',
    },
    {
      name: 'Today',
      href: '/',
      icon: Calendar,
      badge: todayCount > 0 ? todayCount : null,
      kbd: 'T',
    },
    {
      name: 'Upcoming',
      href: '/upcoming',
      icon: Clock,
      kbd: 'U',
    },
    {
      name: 'Projects',
      href: '/projects',
      icon: FolderKanban,
      kbd: 'P',
    },
    {
      name: 'Completed',
      href: '/completed',
      icon: CheckCircle2,
      kbd: 'D',
    },
    {
      name: 'Reports',
      href: '/reports',
      icon: BarChart3,
      kbd: 'R',
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Settings,
      kbd: 'S',
    },
  ];

  return (
    <aside className="w-64 border-r border-zinc-800/60 bg-zinc-950/90 flex flex-col h-screen select-none shrink-0">
      {/* App Header */}
      <div className="p-4 border-b border-zinc-800/40 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-sm">
            W
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100 tracking-tight flex items-center gap-1.5">
              Work OS <span className="text-[10px] text-zinc-500 font-normal px-1.5 py-0.5 rounded bg-zinc-800/60 border border-zinc-700/40">PROD</span>
            </h1>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-3 space-y-2">
        <button
          onClick={() => setCreateModalOpen(true)}
          className="w-full h-9 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 flex items-center justify-between text-xs font-medium transition-colors shadow-sm"
        >
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Task
          </span>
          <span className="kbd-badge bg-indigo-700/50 text-indigo-100 border-indigo-500/30">C</span>
        </button>

        <button
          onClick={() => setSearchModalOpen(true)}
          className="w-full h-8 bg-zinc-900/80 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 rounded-lg px-3 flex items-center justify-between text-xs border border-zinc-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            Quick Search
          </span>
          <span className="kbd-badge">/</span>
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        <div className="px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          Navigation
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'group flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all duration-150',
                isActive
                  ? 'bg-zinc-800/80 text-zinc-100 border border-zinc-700/50 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
              )}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    'w-4 h-4 transition-colors',
                    isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-400'
                  )}
                />
                <span>{item.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded-full text-[10px] font-semibold',
                      isActive
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-zinc-800 text-zinc-400'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
                {item.kbd && (
                  <span className="kbd-badge text-zinc-500 group-hover:text-zinc-300">
                    {item.kbd}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile & Status */}
      <div className="p-3 border-t border-zinc-800/60 bg-zinc-950">
        <div className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-zinc-900/40 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold ring-1 ring-zinc-700 shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-zinc-200 leading-none truncate">
                {user?.name || 'User'}
              </span>
              <span className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1">
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    isFocusing ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                  )}
                />
                {isFocusing ? 'Focusing' : 'Productive'}
              </span>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
