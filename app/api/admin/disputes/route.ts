import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/admin';

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const disputes = await prisma.dispute.findMany({
    where: { resolution: null },
    include: { order: true, evidence: false },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json({ disputes });
}
