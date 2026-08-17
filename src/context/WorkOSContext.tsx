'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Task, Project } from '@/types';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

interface WorkOSContextType {
  user: User | null;
  tasks: Task[];
  projects: Project[];
  activeFocusTask: Task | null;
  focusTimerSeconds: number;
  isFocusing: boolean;
  isCreateModalOpen: boolean;
  isSearchModalOpen: boolean;
  editingTask: Task | null;
  setCreateModalOpen: (open: boolean) => void;
  setSearchModalOpen: (open: boolean) => void;
  setEditingTask: (task: Task | null) => void;
  refreshData: () => Promise<void>;
  createTask: (taskData: any) => Promise<Task>;
  updateTask: (id: string, updates: any) => Promise<Task>;
  completeTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  startFocus: (id: string) => Promise<void>;
  pauseFocus: (id: string) => Promise<void>;
  createProject: (projectData: any) => Promise<Project>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const WorkOSContext = createContext<WorkOSContextType | undefined>(undefined);

export function WorkOSProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);
  const [focusTimerSeconds, setFocusTimerSeconds] = useState<number>(0);
  const [isFocusing, setIsFocusing] = useState<boolean>(false);
  const [isCreateModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [isSearchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState<boolean>(true);

  const router = useRouter();
  const pathname = usePathname();

  const isAuthPage = pathname === '/login' || pathname === '/register';

  const checkAuthSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          return data.user;
        }
      }
      setUser(null);
      return null;
    } catch (e) {
      setUser(null);
      return null;
    } finally {
      setIsLoadingSession(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error('Failed to fetch tasks', e);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (e) {
      console.error('Failed to fetch projects', e);
    }
  };

  const fetchActiveFocus = async () => {
    try {
      const res = await fetch('/api/tasks/focus');
      if (res.ok) {
        const active = await res.json();
        setActiveFocusTask(active);
        setIsFocusing(Boolean(active));
      }
    } catch (e) {
      console.error('Failed to fetch active focus task', e);
    }
  };

  const refreshData = async () => {
    if (user) {
      await Promise.all([fetchTasks(), fetchProjects(), fetchActiveFocus()]);
    }
  };

  useEffect(() => {
    checkAuthSession().then((u) => {
      if (!u && !isAuthPage) {
        router.push('/login');
      } else if (u && isAuthPage) {
        router.push('/');
      }
    });
  }, [pathname]);

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  // Timer loop for active focus session
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isFocusing && activeFocusTask) {
      interval = setInterval(() => {
        setFocusTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setFocusTimerSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isFocusing, activeFocusTask]);

  // Global Keyboard Shortcuts (C, /, T, I, U, P, D, R, S, Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!user) return;
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) {
        if (e.key === 'Escape') {
          setCreateModalOpen(false);
          setSearchModalOpen(false);
        }
        return;
      }

      const key = e.key.toLowerCase();

      if (key === 'c') {
        e.preventDefault();
        setCreateModalOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        setSearchModalOpen(true);
      } else if (key === 't') {
        e.preventDefault();
        router.push('/');
      } else if (key === 'i') {
        e.preventDefault();
        router.push('/inbox');
      } else if (key === 'u') {
        e.preventDefault();
        router.push('/upcoming');
      } else if (key === 'p') {
        e.preventDefault();
        router.push('/projects');
      } else if (key === 'd') {
        e.preventDefault();
        router.push('/completed');
      } else if (key === 'r') {
        e.preventDefault();
        router.push('/reports');
      } else if (key === 's') {
        e.preventDefault();
        router.push('/settings');
      } else if (e.key === 'Escape') {
        setCreateModalOpen(false);
        setSearchModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router, user]);

  // Auth Functions
  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }

    const data = await res.json();
    setUser(data.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Registration failed');
    }

    const data = await res.json();
    setUser(data.user);
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setTasks([]);
    setProjects([]);
    setActiveFocusTask(null);
    router.push('/login');
  };

  // Actions
  const createTask = async (taskData: any): Promise<Task> => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create task');
    }
    const created = await res.json();
    setTasks((prev) => [created, ...prev]);
    fetchProjects();
    return created;
  };

  const updateTask = async (id: string, updates: any): Promise<Task> => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );

    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    if (!res.ok) {
      refreshData();
      const err = await res.json();
      throw new Error(err.error || 'Failed to update task');
    }

    const updated = await res.json();
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    fetchProjects();
    fetchActiveFocus();
    return updated;
  };

  const completeTask = async (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === 'completed' ? 'todo' : 'completed',
              completedAt: t.status === 'completed' ? null : new Date().toISOString(),
            }
          : t
      )
    );

    const res = await fetch(`/api/tasks/${id}/complete`, { method: 'POST' });
    if (!res.ok) {
      refreshData();
    } else {
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      fetchProjects();
      fetchActiveFocus();
    }
  };

  const deleteTask = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      refreshData();
    } else {
      fetchProjects();
      fetchActiveFocus();
    }
  };

  const startFocus = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}/start`, { method: 'POST' });
    if (res.ok) {
      const active = await res.json();
      setActiveFocusTask(active);
      setIsFocusing(true);
      setFocusTimerSeconds(0);
      fetchTasks();
    }
  };

  const pauseFocus = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}/pause`, { method: 'POST' });
    if (res.ok) {
      setActiveFocusTask(null);
      setIsFocusing(false);
      fetchTasks();
    }
  };

  const createProject = async (projectData: any): Promise<Project> => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projectData),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create project');
    }
    const prj = await res.json();
    setProjects((prev) => [...prev, prj]);
    return prj;
  };

  return (
    <WorkOSContext.Provider
      value={{
        user,
        tasks,
        projects,
        activeFocusTask,
        focusTimerSeconds,
        isFocusing,
        isCreateModalOpen,
        isSearchModalOpen,
        editingTask,
        setCreateModalOpen,
        setSearchModalOpen,
        setEditingTask,
        refreshData,
        createTask,
        updateTask,
        completeTask,
        deleteTask,
        startFocus,
        pauseFocus,
        createProject,
        login,
        register,
        logout,
      }}
    >
      {children}
    </WorkOSContext.Provider>
  );
}

export function useWorkOS() {
  const context = useContext(WorkOSContext);
  if (!context) {
    throw new Error('useWorkOS must be used within a WorkOSProvider');
  }
  return context;
}
