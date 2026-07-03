import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAdminRequest } from '@/lib/admin';
import { PublicKey } from '@solana/web3.js';
import { sendRelease, sendRefund } from '@/lib/solana/program';
import { refundPayment } from '@/lib/paystack';

// POST /api/admin/disputes/[id]/resolve
// Body: { decision: "RELEASE" | "REFUND" }
// RELEASE → USDC goes on-chain to seller's wallet
// REFUND  → USDC returns to admin pool, then Paystack refunds buyer's card/bank
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const dispute = await prisma.dispute.findUnique({
    where: { id: params.id },
    include: { order: true },
  });
  if (!dispute) {
    return NextResponse.json({ error: 'Dispute not found.' }, { status: 404 });
  }
  if (dispute.resolution) {
    return NextResponse.json({ error: 'This dispute has already been resolved.' }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));
  const decision = body?.decision;
  if (decision !== 'RELEASE' && decision !== 'REFUND') {
    return NextResponse.json({ error: 'decision must be "RELEASE" or "REFUND".' }, { status: 400 });
  }

  const { order } = dispute;

  // Execute on-chain action
  try {
    if (decision === 'RELEASE') {
      const sellerPubkey = new PublicKey(order.sellerWallet);
      await sendRelease(order.code, sellerPubkey);
    } else {
      // USDC returns to admin pool; Paystack refund goes to buyer's card/bank
      await sendRefund(order.code);

      // Trigger Paystack refund if we have a reference
      if (order.paystackReference) {
        try {
          await refundPayment(order.paystackReference);
        } catch (err) {
          // Log but don't fail — admin can manually refund via Paystack dashboard
          console.error('Paystack refund failed (manual refund may be needed):', err);
        }
      }
    }
  } catch (err: any) {
    console.error('On-chain dispute resolution failed:', err);
    return NextResponse.json(
      { error: 'On-chain transaction failed. Please try again.' },
      { status: 502 }
    );
  }

  const orderStatus = decision === 'RELEASE' ? 'RESOLVED_RELEASE' : 'RESOLVED_REFUND';

  const [, updatedOrder] = await prisma.$transaction([
    prisma.dispute.update({
      where: { id: params.id },
      data: { resolution: decision, resolvedAt: new Date() },
    }),
    prisma.paymentRequest.update({
      where: { id: dispute.orderId },
      data: { status: orderStatus },
    }),
  ]);

  return NextResponse.json({ order: updatedOrder });
}
