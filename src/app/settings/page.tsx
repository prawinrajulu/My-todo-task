'use client';

import React, { useState } from 'react';
import { useWorkOS } from '@/context/WorkOSContext';
import { Settings, Command, Bell, User, Database, ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useWorkOS();
  const [reminders, setReminders] = useState({
    dueDate: true,
    overdue: true,
    upcoming: true,
  });

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-800/60 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" /> System Settings & Preferences <span className="kbd-badge font-normal text-xs text-zinc-400">S</span>
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Configure notifications, keyboard shortcuts, and profile configuration.
        </p>
      </div>

      {/* User Profile Info */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800 space-y-4">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-400" /> Profile & System User
        </h2>
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg ring-2 ring-zinc-700">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">{user?.name || 'User'}</h3>
            <p className="text-xs text-zinc-400">{user?.email || 'user@workos.dev'} · Personal Work OS Account</p>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Reference Table */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800 space-y-4">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Command className="w-4 h-4 text-indigo-400" /> Keyboard Shortcuts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {[
            { key: 'C', desc: 'Create new task' },
            { key: '/', desc: 'Global fuzzy search' },
            { key: 'T', desc: 'Navigate to Today' },
            { key: 'I', desc: 'Navigate to Inbox' },
            { key: 'U', desc: 'Navigate to Upcoming' },
            { key: 'P', desc: 'Navigate to Projects' },
            { key: 'D', desc: 'Navigate to Completed (Done)' },
            { key: 'R', desc: 'Navigate to Reports' },
            { key: 'S', desc: 'Navigate to Settings' },
            { key: 'Esc', desc: 'Close open modal' },
            { key: 'Enter', desc: 'Save task / confirm input' },
          ].map((sc) => (
            <div key={sc.key} className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800">
              <span className="text-zinc-300">{sc.desc}</span>
              <kbd className="kbd-badge font-mono">{sc.key}</kbd>
            </div>
          ))}
        </div>
      </div>

      {/* Reminder Controls */}
      <div className="glass-panel p-6 rounded-xl border border-zinc-800 space-y-4">
        <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-400" /> Notification & Reminder Preferences
        </h2>
        <div className="space-y-3 text-xs">
          <label className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 cursor-pointer">
            <div>
              <div className="font-semibold text-zinc-200">Due Date Reminders</div>
              <div className="text-zinc-500 text-[11px]">Notify when tasks reach scheduled time</div>
            </div>
            <input
              type="checkbox"
              checked={reminders.dueDate}
              onChange={(e) => setReminders({ ...reminders, dueDate: e.target.checked })}
              className="accent-indigo-500 w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800 cursor-pointer">
            <div>
              <div className="font-semibold text-zinc-200">Overdue Alerts</div>
              <div className="text-zinc-500 text-[11px]">Highlight uncompleted past due tasks</div>
            </div>
            <input
              type="checkbox"
              checked={reminders.overdue}
              onChange={(e) => setReminders({ ...reminders, overdue: e.target.checked })}
              className="accent-indigo-500 w-4 h-4 cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
