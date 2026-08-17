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

    // Close any active time entry
    const openEntry = await prisma.timeEntry.findFirst({
      where: { taskId: params.id, userId, endTime: null },
    });

    let addedMinutes = 0;
    if (openEntry) {
      const now = new Date();
      const durationSec = Math.floor((now.getTime() - new Date(openEntry.startTime).getTime()) / 1000);
      addedMinutes = Math.round(durationSec / 60);

      await prisma.timeEntry.update({
        where: { id: openEntry.id },
        data: {
          endTime: now,
          durationSeconds: durationSec,
        },
      });
    }

    // Set task status to todo and update actualMinutes
    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: {
        status: 'todo',
        actualMinutes: (task.actualMinutes || 0) + addedMinutes,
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
        action: 'focus_paused',
        details: `Paused Focus Mode on "${task.title}"`,
      },
    });

    return NextResponse.json(updatedTask);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
