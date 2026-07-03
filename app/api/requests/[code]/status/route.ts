import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const ALLOWED_TRANSITIONS: Record<string, string> = {
  FUNDS_LOCKED: 'SHIPPED',
  SHIPPED: 'IN_TRANSIT',
  IN_TRANSIT: 'DELIVERED',
};

export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });
  if (!order) {
    return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
  }

  const nextStatus = ALLOWED_TRANSITIONS[order.status];
  if (!nextStatus) {
    return NextResponse.json(
      { error: `No forward status update is available from ${order.status}.` },
      { status: 409 }
    );
  }

  const body = await req.json().catch(() => ({}));

  // Moving FUNDS_LOCKED -> SHIPPED requires the shipping details from screen 4.
  if (order.status === 'FUNDS_LOCKED') {
    const { courier, trackingNumber, shippingDate } = body ?? {};
    if (!courier || !trackingNumber || !shippingDate) {
      return NextResponse.json(
        { error: 'Courier, tracking number, and shipping date are required to mark as shipped.' },
        { status: 400 }
      );
    }
    const updated = await prisma.paymentRequest.update({
      where: { code: params.code },
      data: {
        status: 'SHIPPED',
        courier,
        trackingNumber,
        shippingDate: new Date(shippingDate),
      },
    });
    return NextResponse.json({ order: updated });
  }

  const updated = await prisma.paymentRequest.update({
    where: { code: params.code },
    data: { status: nextStatus as 'IN_TRANSIT' | 'DELIVERED' },
  });
  return NextResponse.json({ order: updated });
}
