import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getCurrentUserId();

    // Check if task exists
    const task = await prisma.task.findFirst({
      where: { id: params.id, userId },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Only ONE task can be active (in_progress) at a time
    // Pause any other tasks currently in_progress
    const existingInProgress = await prisma.task.findMany({
      where: { userId, status: 'in_progress', id: { not: params.id } },
    });

    for (const inProg of existingInProgress) {
      await prisma.task.update({
        where: { id: inProg.id },
        data: { status: 'todo' },
      });
      // Close open time entry if any
      const openEntry = await prisma.timeEntry.findFirst({
        where: { taskId: inProg.id, userId, endTime: null },
      });
      if (openEntry) {
        const now = new Date();
        const durationSec = Math.floor((now.getTime() - new Date(openEntry.startTime).getTime()) / 1000);
        await prisma.timeEntry.update({
          where: { id: openEntry.id },
          data: {
            endTime: now,
            durationSeconds: durationSec,
          },
        });
      }
    }

    // Set target task to in_progress
    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: { status: 'in_progress' },
      include: {
        project: true,
        subtasks: true,
        labels: { include: { label: true } },
      },
    });

    // Create a new active time entry
    await prisma.timeEntry.create({
      data: {
        taskId: task.id,
        userId,
        startTime: new Date(),
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        taskId: task.id,
        projectId: task.projectId,
        action: 'focus_started',
        details: `Started Focus Mode on "${task.title}"`,
      },
    });

    return NextResponse.json(updatedTask);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
