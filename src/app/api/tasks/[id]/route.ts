import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getCurrentUserId();
    const task = await prisma.task.findFirst({
      where: { id: params.id, userId },
      include: {
        project: true,
        subtasks: { orderBy: { sortOrder: 'asc' } },
        labels: { include: { label: true } },
        dependencies: { include: { dependsOnTask: true } },
        timeEntries: { orderBy: { startTime: 'desc' } },
      },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json(task);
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

    const existingTask = await prisma.task.findFirst({
      where: { id: params.id, userId },
    });

    if (!existingTask) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const {
      title,
      description,
      status,
      priority,
      projectId,
      dueDate,
      dueTime,
      estimatedMinutes,
      actualMinutes,
      subtasks,
      labels,
      notes,
    } = body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description ? description.trim() : null;
    if (status !== undefined) {
      updateData.status = status;
      if (status === 'completed' && existingTask.status !== 'completed') {
        updateData.completedAt = new Date();
      } else if (status !== 'completed') {
        updateData.completedAt = null;
      }
    }
    if (priority !== undefined) updateData.priority = priority;
    if (projectId !== undefined) updateData.projectId = projectId || null;
    if (dueDate !== undefined) updateData.dueDate = dueDate || null;
    if (dueTime !== undefined) updateData.dueTime = dueTime || null;
    if (estimatedMinutes !== undefined) updateData.estimatedMinutes = Number(estimatedMinutes);
    if (actualMinutes !== undefined) updateData.actualMinutes = Number(actualMinutes);
    if (notes !== undefined) updateData.notes = notes || null;

    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: updateData,
      include: {
        project: true,
        subtasks: true,
        labels: { include: { label: true } },
      },
    });

    // Update subtasks if provided
    if (Array.isArray(subtasks)) {
      await prisma.subtask.deleteMany({ where: { taskId: params.id } });
      for (let i = 0; i < subtasks.length; i++) {
        const st = subtasks[i];
        await prisma.subtask.create({
          data: {
            taskId: params.id,
            title: typeof st === 'string' ? st : st.title,
            completed: typeof st === 'object' ? Boolean(st.completed) : false,
            sortOrder: i,
          },
        });
      }
    }

    // Handle labels update if provided
    if (Array.isArray(labels)) {
      await prisma.taskLabel.deleteMany({ where: { taskId: params.id } });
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
          data: { taskId: params.id, labelId: labelObj.id },
        });
      }
    }

    // Log Activity
    await prisma.activityLog.create({
      data: {
        userId,
        taskId: updatedTask.id,
        projectId: updatedTask.projectId,
        action: 'updated',
        details: `Task "${updatedTask.title}" updated`,
      },
    });

    // Handle recurring task generation on completion
    if (status === 'completed' && existingTask.status !== 'completed' && existingTask.recurrenceRule) {
      // Create next occurrence if recurring
      let nextDue = new Date();
      if (existingTask.recurrenceRule === 'daily') {
        nextDue.setDate(nextDue.getDate() + 1);
      } else if (existingTask.recurrenceRule === 'weekly') {
        nextDue.setDate(nextDue.getDate() + 7);
      } else if (existingTask.recurrenceRule === 'monthly') {
        nextDue.setMonth(nextDue.getMonth() + 1);
      }

      await prisma.task.create({
        data: {
          userId,
          title: existingTask.title,
          description: existingTask.description,
          status: 'todo',
          priority: existingTask.priority,
          projectId: existingTask.projectId,
          dueDate: nextDue.toISOString().split('T')[0],
          dueTime: existingTask.dueTime,
          estimatedMinutes: existingTask.estimatedMinutes,
          recurrenceRule: existingTask.recurrenceRule,
        },
      });
    }

    const result = await prisma.task.findUnique({
      where: { id: params.id },
      include: {
        project: true,
        subtasks: { orderBy: { sortOrder: 'asc' } },
        labels: { include: { label: true } },
      },
    });

    return NextResponse.json(result);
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
    const task = await prisma.task.findFirst({
      where: { id: params.id, userId },
    });

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    await prisma.task.delete({ where: { id: params.id } });

    await prisma.activityLog.create({
      data: {
        userId,
        action: 'deleted',
        details: `Task "${task.title}" deleted`,
      },
    });

    return NextResponse.json({ success: true, id: params.id });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
