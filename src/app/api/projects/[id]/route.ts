import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getCurrentUserId();

    const project = await prisma.project.findFirst({
      where: { id: params.id, userId },
      include: {
        tasks: {
          include: {
            subtasks: { orderBy: { sortOrder: 'asc' } },
            labels: { include: { label: true } },
          },
          orderBy: [
            { priority: 'desc' },
            { dueDate: 'asc' },
            { createdAt: 'desc' },
          ],
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const totalTasks = project.tasks.length;
    const completedTasks = project.tasks.filter((t) => t.status === 'completed').length;
    const inProgressTasks = project.tasks.filter((t) => t.status === 'in_progress');
    const todoTasks = project.tasks.filter((t) => t.status === 'todo' || t.status === 'inbox');
    const completedTasksList = project.tasks.filter((t) => t.status === 'completed');

    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return NextResponse.json({
      ...project,
      totalTasks,
      completedTasks,
      progressPercentage,
      sections: {
        inProgress: inProgressTasks,
        next: todoTasks,
        completed: completedTasksList,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getCurrentUserId();
    const body = await req.json();
    const { name, icon, description, color, status } = body;

    const updated = await prisma.project.update({
      where: { id: params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(icon && { icon }),
        ...(description !== undefined && { description: description ? description.trim() : null }),
        ...(color && { color }),
        ...(status && { status }),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getCurrentUserId();
    await prisma.project.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ success: true, id: params.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
