import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPayment } from '@/lib/paystack';
import { sendDeposit } from '@/lib/solana/program';

// POST /api/requests/[code]/pay-verify
// Body: { reference: string }
// 1. Verifies the Paystack transaction is genuinely paid
// 2. Deposits equivalent USDC from admin pool into the on-chain escrow vault
// 3. Updates Postgres status to FUNDS_LOCKED
export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });
  if (!order) {
    return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
  }
  if (order.status !== 'CREATED') {
    // Already processed — return success so the callback page doesn't error on double-call
    return NextResponse.json({ alreadyProcessed: true, order });
  }

  const body = await req.json().catch(() => ({}));
  const reference = typeof body?.reference === 'string' ? body.reference : null;
  if (!reference) {
    return NextResponse.json({ error: 'Payment reference is required.' }, { status: 400 });
  }

  // Verify with Paystack — never trust the client alone
  let payment;
  try {
    payment = await verifyPayment(reference);
  } catch (err: any) {
    console.error('Paystack verify error:', err);
    return NextResponse.json({ error: 'Could not verify payment. Please try again.' }, { status: 502 });
  }

  if (!payment.paid) {
    return NextResponse.json({ error: 'Payment was not completed. Please try paying again.' }, { status: 402 });
  }

  // Deposit equivalent USDC into the on-chain escrow vault
  try {
    await sendDeposit(params.code);
  } catch (err: any) {
    console.error('Solana deposit failed:', err);
    return NextResponse.json(
      { error: 'Payment received but on-chain deposit failed. Please contact support.' },
      { status: 502 }
    );
  }

  // Lock status in Postgres
  const updated = await prisma.paymentRequest.update({
    where: { code: params.code },
    data: {
      status: 'FUNDS_LOCKED',
      paidAt: new Date(),
      buyerEmail: payment.email || order.buyerEmail,
      paystackReference: reference,
    },
  });

  return NextResponse.json({ order: updated });
}
