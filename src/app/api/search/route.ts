import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim() || '';

    if (!q) {
      return NextResponse.json({ tasks: [], projects: [], labels: [] });
    }

    const tasks = await prisma.task.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: q } },
          { description: { contains: q } },
          { notes: { contains: q } },
          { subtasks: { some: { title: { contains: q } } } },
        ],
      },
      include: {
        project: true,
        labels: { include: { label: true } },
      },
      take: 20,
    });

    const projects = await prisma.project.findMany({
      where: {
        userId,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
        ],
      },
      take: 10,
    });

    const labels = await prisma.label.findMany({
      where: {
        userId,
        name: { contains: q },
      },
      take: 10,
    });

    return NextResponse.json({ tasks, projects, labels });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
