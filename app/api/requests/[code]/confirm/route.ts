import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { PublicKey } from '@solana/web3.js';
import { canConfirmDelivery } from '@/lib/status';
import { sendRelease } from '@/lib/solana/program';

// POST /api/requests/[code]/confirm
// Buyer clicks "Confirm Delivery" — backend automatically releases
// USDC from the escrow vault to the seller's Solana wallet.
// No second wallet popup: the admin keypair signs the release.
export async function POST(_req: NextRequest, { params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });
  if (!order) {
    return NextResponse.json({ error: 'Payment request not found.' }, { status: 404 });
  }
  if (!canConfirmDelivery(order.status as any)) {
    return NextResponse.json(
      { error: `Delivery cannot be confirmed from status ${order.status}.` },
      { status: 409 }
    );
  }

  let sellerPubkey: PublicKey;
  try {
    sellerPubkey = new PublicKey(order.sellerWallet);
  } catch {
    return NextResponse.json({ error: 'Invalid seller wallet address on this order.' }, { status: 400 });
  }

  // Release USDC from the on-chain vault → seller's USDC ATA
  try {
    await sendRelease(params.code, sellerPubkey);
  } catch (err: any) {
    console.error('Solana release failed:', err);
    return NextResponse.json(
      { error: 'On-chain release failed. Please try again or contact support.' },
      { status: 502 }
    );
  }

  const updated = await prisma.paymentRequest.update({
    where: { code: params.code },
    data: { status: 'CONFIRMED', confirmedAt: new Date() },
  });

  return NextResponse.json({ order: updated });
}
