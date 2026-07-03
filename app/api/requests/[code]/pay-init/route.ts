import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { initializePayment } from '@/lib/paystack';

// POST /api/requests/[code]/pay-init
// Body: { email: string }
// Initializes a Paystack payment session and returns the checkout URL.
export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });
  if (!order) {
    return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
  }
  if (order.status !== 'CREATED') {
    return NextResponse.json({ error: `This order has already been paid (status: ${order.status}).` }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'A valid email address is required to proceed with payment.' }, { status: 400 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const callbackUrl = `${baseUrl}/pay/${params.code}/callback`;

  let result;
  try {
    result = await initializePayment({
      email,
      amountNgn: order.amountNgn,
      reference: `pactpay-${params.code}`,
      callbackUrl,
      metadata: {
        orderCode: params.code,
        productName: order.productName,
      },
    });
  } catch (err: any) {
    console.error('Paystack init failed:', err);
    return NextResponse.json({ error: 'Could not initialize payment. Please try again.' }, { status: 502 });
  }

  // Store buyer email and reference for later verification
  await prisma.paymentRequest.update({
    where: { code: params.code },
    data: { buyerEmail: email, paystackReference: result.reference },
  });

  return NextResponse.json({ authorizationUrl: result.authorizationUrl });
}
