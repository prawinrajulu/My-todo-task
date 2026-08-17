import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(req.url);
    const view = searchParams.get('view');
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const label = searchParams.get('label');

    const todayStr = new Date().toISOString().split('T')[0];

    const whereClause: any = { userId };

    if (projectId) {
      whereClause.projectId = projectId;
    }

    if (status) {
      whereClause.status = status;
    }

    if (label) {
      whereClause.labels = {
        some: {
          label: {
            name: label,
          },
        },
      };
    }

    if (view === 'inbox') {
      whereClause.status = 'inbox';
    } else if (view === 'today') {
      whereClause.OR = [
        { dueDate: todayStr },
        { dueDate: { lt: todayStr }, status: { notIn: ['completed', 'cancelled'] } },
        { status: 'in_progress' },
      ];
    } else if (view === 'upcoming') {
      whereClause.dueDate = { gt: todayStr };
      whereClause.status = { notIn: ['completed', 'cancelled'] };
    } else if (view === 'completed') {
      whereClause.status = 'completed';
    }

    const tasks = await prisma.task.findMany({
      where: whereClause,
      include: {
        project: true,
        subtasks: {
          orderBy: { sortOrder: 'asc' },
        },
        labels: {
          include: { label: true },
        },
        dependencies: {
          include: { dependsOnTask: true },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { dueTime: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json(tasks);
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const body = await req.json();

    const {
      title,
      description,
      status = 'todo',
      priority = 'none',
      projectId,
      dueDate,
      dueTime,
      estimatedMinutes = 0,
      labels = [],
      subtasks = [],
      recurrenceRule,
      notes,
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
    }

    // Determine initial status: if no project and no due date, default to inbox unless specified
    const initialStatus = (!projectId && !dueDate && status === 'todo') ? 'inbox' : status;

    const newTask = await prisma.task.create({
      data: {
        userId,
        title: title.trim(),
        description: description?.trim() || null,
        status: initialStatus,
        priority: priority || 'none',
        projectId: projectId || null,
        dueDate: dueDate || null,
        dueTime: dueTime || null,
        estimatedMinutes: Number(estimatedMinutes) || 0,
        recurrenceRule: recurrenceRule || null,
        notes: notes || null,
        subtasks: {
          create: subtasks.map((st: string | { title: string }, index: number) => ({
            title: typeof st === 'string' ? st : st.title,
            completed: false,
            sortOrder: index,
          })),
        },
      },
      include: {
        project: true,
        subtasks: true,
        labels: { include: { label: true } },
      },
    });

    // Attach labels if provided
    if (Array.isArray(labels) && labels.length > 0) {
      for (const lName of labels) {
        const cleanName = lName.replace(/^#/, '');
        let labelObj = await prisma.label.findFirst({
          where: { userId, name: cleanName },
        });

        if (!labelObj) {
          labelObj = await prisma.label.create({
            data: { userId, name: cleanName, color: '#6366f1' },
          });
        }

        await prisma.taskLabel.create({
          data: {
            taskId: newTask.id,
            labelId: labelObj.id,
          },
        });
      }
    }

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId,
        taskId: newTask.id,
        projectId: newTask.projectId,
        action: 'created',
        details: `Task "${newTask.title}" created`,
      },
    });

    const refreshedTask = await prisma.task.findUnique({
      where: { id: newTask.id },
      include: {
        project: true,
        subtasks: true,
        labels: { include: { label: true } },
      },
    });

    return NextResponse.json(refreshedTask, { status: 201 });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'Failed to create task' }, { status: 500 });
  }
}
