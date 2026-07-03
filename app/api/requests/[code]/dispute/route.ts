import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { canOpenDispute } from '@/lib/status';

export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });
  if (!order) {
    return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
  }
  if (!canOpenDispute(order.status as any)) {
    return NextResponse.json(
      { error: `A dispute can't be opened from status ${order.status}.` },
      { status: 409 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const openedBy = body?.openedBy === 'seller' ? 'seller' : 'buyer';
  const reason = typeof body?.reason === 'string' ? body.reason : null;

  const [, updated] = await prisma.$transaction([
    prisma.dispute.create({
      data: { orderId: order.id, openedBy, reason },
    }),
    prisma.paymentRequest.update({
      where: { code: params.code },
      data: { status: 'DISPUTED' },
    }),
  ]);

  return NextResponse.json({ order: updated });
}
