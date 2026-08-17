import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getCurrentUserId();
    const task = await prisma.task.findFirst({
      where: { id: params.id, userId },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const isCurrentlyCompleted = task.status === 'completed';
    const newStatus = isCurrentlyCompleted ? 'todo' : 'completed';

    // Close any active time entry if completed
    if (newStatus === 'completed') {
      const openEntry = await prisma.timeEntry.findFirst({
        where: { taskId: params.id, userId, endTime: null },
      });
      if (openEntry) {
        const now = new Date();
        const durationSec = Math.floor((now.getTime() - new Date(openEntry.startTime).getTime()) / 1000);
        await prisma.timeEntry.update({
          where: { id: openEntry.id },
          data: { endTime: now, durationSeconds: durationSec },
        });
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: {
        status: newStatus,
        completedAt: newStatus === 'completed' ? new Date() : null,
      },
      include: {
        project: true,
        subtasks: true,
        labels: { include: { label: true } },
      },
    });

    await prisma.activityLog.create({
      data: {
        userId,
        taskId: task.id,
        projectId: task.projectId,
        action: newStatus === 'completed' ? 'completed' : 'uncompleted',
        details: `Task "${task.title}" marked as ${newStatus}`,
      },
    });

    return NextResponse.json(updatedTask);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
