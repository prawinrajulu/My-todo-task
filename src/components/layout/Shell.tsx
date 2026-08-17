'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { FocusBar } from '../focus/FocusBar';
import { CreateTaskModal } from '../task/CreateTaskModal';
import { EditTaskModal } from '../task/EditTaskModal';
import { SearchModal } from '../common/SearchModal';
import { WorkOSProvider, useWorkOS } from '@/context/WorkOSContext';

function ShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login' || pathname === '/register';

  if (isAuthPage) {
    return <div className="min-h-screen bg-background text-foreground">{children}</div>;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Left Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Active Focus Bar */}
        <FocusBar />

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto bg-zinc-950/40">
          {children}
        </main>
      </div>

      {/* Global Modals */}
      <CreateTaskModal />
      <EditTaskModal />
      <SearchModal />
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <WorkOSProvider>
      <ShellContent>{children}</ShellContent>
    </WorkOSProvider>
  );
}
