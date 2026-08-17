import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });

    const projectsWithMetrics = await Promise.all(
      projects.map(async (prj: any) => {
        const completedCount = await prisma.task.count({
          where: { projectId: prj.id, status: 'completed' },
        });
        const totalCount = prj._count.tasks;
        const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

        return {
          ...prj,
          taskCount: totalCount,
          completedCount,
          progressPercentage: progressPct,
        };
      })
    );

    return NextResponse.json(projectsWithMetrics);
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const body = await req.json();
    const { name, icon = '📁', description, color = '#6366f1' } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
    }

    const count = await prisma.project.count({ where: { userId } });

    const project = await prisma.project.create({
      data: {
        userId,
        name: name.trim(),
        icon,
        description: description?.trim() || null,
        color,
        sortOrder: count + 1,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
