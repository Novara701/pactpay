import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/admin';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const dispute = await prisma.dispute.findUnique({
    where: { id: params.id },
    include: { order: true, evidence: { orderBy: { createdAt: 'asc' } } },
  });

  if (!dispute) {
    return NextResponse.json({ error: 'Dispute not found.' }, { status: 404 });
  }

  return NextResponse.json({ dispute });
}
