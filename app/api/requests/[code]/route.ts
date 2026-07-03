import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({
    where: { code: params.code },
    include: { dispute: { include: { evidence: true } } },
  });

  if (!order) {
    return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
  }

  return NextResponse.json({ order });
}
