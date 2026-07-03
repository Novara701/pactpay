import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyWebhookSignature } from '@/lib/paystack';
import { sendDeposit } from '@/lib/solana/program';

// POST /api/webhook/paystack
// Paystack calls this endpoint after every payment event.
// This is the reliable backup to the callback page — if the buyer's
// browser closes before the callback fires, this still locks the funds.
export async function POST(req: NextRequest) {
  const rawBody  = await req.text();
  const signature = req.headers.get('x-paystack-signature') || '';

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  // Only handle successful charge events
  if (event.event !== 'charge.success') {
    return NextResponse.json({ received: true });
  }

  const reference: string = event.data?.reference ?? '';
  if (!reference.startsWith('pactpay-')) {
    // Not a PactPay payment — ignore silently
    return NextResponse.json({ received: true });
  }

  const code = reference.replace('pactpay-', '');
  const order = await prisma.paymentRequest.findUnique({ where: { code } });

  if (!order || order.status !== 'CREATED') {
    // Already processed or doesn't exist — respond 200 so Paystack stops retrying
    return NextResponse.json({ received: true });
  }

  try {
    await sendDeposit(code);
    await prisma.paymentRequest.update({
      where: { code },
      data: {
        status: 'FUNDS_LOCKED',
        paidAt: new Date(),
        paystackReference: reference,
        buyerEmail: event.data?.customer?.email ?? order.buyerEmail,
      },
    });
  } catch (err) {
    console.error('Webhook: deposit failed for order', code, err);
    // Return 500 so Paystack retries the webhook
    return NextResponse.json({ error: 'Deposit failed.' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
