import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserId } from '@/lib/auth';

export const dynamic = 'force-dynamic';


export async function GET(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    const labels = await prisma.label.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(labels);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
