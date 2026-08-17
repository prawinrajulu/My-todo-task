import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const todayStr = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000);

    // Today's stats
    const todayTasks = await prisma.task.findMany({
      where: {
        userId,
        OR: [
          { dueDate: todayStr },
          { dueDate: { lt: todayStr }, status: { notIn: ['completed', 'cancelled'] } },
          { status: 'in_progress' },
        ],
      },
    });

    const todayCompletedCount = await prisma.task.count({
      where: {
        userId,
        status: 'completed',
        completedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      },
    });

    const todayRemainingCount = todayTasks.filter((t) => t.status !== 'completed').length;

    // Weekly Summary
    const weeklyCompletedCount = await prisma.task.count({
      where: {
        userId,
        status: 'completed',
        completedAt: { gte: sevenDaysAgo },
      },
    });

    const weeklyCreatedCount = await prisma.task.count({
      where: {
        userId,
        createdAt: { gte: sevenDaysAgo },
      },
    });

    const overdueCount = await prisma.task.count({
      where: {
        userId,
        dueDate: { lt: todayStr },
        status: { notIn: ['completed', 'cancelled'] },
      },
    });

    // Time spent in minutes
    const timeEntries = await prisma.timeEntry.findMany({
      where: {
        userId,
        startTime: { gte: sevenDaysAgo },
      },
    });

    const totalSecondsSpent = timeEntries.reduce((sum, entry) => sum + (entry.durationSeconds || 0), 0);
    const totalMinutesSpent = Math.round(totalSecondsSpent / 60);

    // Project progress breakdown
    const projects = await prisma.project.findMany({
      where: { userId },
      include: {
        _count: { select: { tasks: true } },
      },
    });

    const projectProgress = await Promise.all(
      projects.map(async (p) => {
        const completed = await prisma.task.count({
          where: { projectId: p.id, status: 'completed' },
        });
        const total = p._count.tasks;
        const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
        return {
          id: p.id,
          name: p.name,
          icon: p.icon,
          color: p.color,
          total,
          completed,
          percentage: pct,
        };
      })
    );

    // Most active project this week
    let mostActiveProject = 'None';
    let maxProjectCompleted = 0;
    for (const prj of projectProgress) {
      if (prj.completed > maxProjectCompleted) {
        maxProjectCompleted = prj.completed;
        mostActiveProject = prj.name;
      }
    }

    return NextResponse.json({
      today: {
        completed: todayCompletedCount,
        remaining: todayRemainingCount,
      },
      weekly: {
        completedCount: weeklyCompletedCount,
        createdCount: weeklyCreatedCount,
        overdueCount,
        timeSpentMinutes: totalMinutesSpent,
        mostActiveProject,
      },
      projects: projectProgress,
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
