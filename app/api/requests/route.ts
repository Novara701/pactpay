import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateCode } from '@/lib/code';
import { PublicKey } from '@solana/web3.js';
import { getNgnUsdcRate, ngnToUsdc, usdcToUnits } from '@/lib/exchange-rate';
import { sendInitializeOrder } from '@/lib/solana/program';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    productName,
    productDescription,
    amountNgn,
    estimatedDeliveryDays,
    buyerName,
    sellerWallet,
  } = body ?? {};

  if (!productName || typeof productName !== 'string') {
    return NextResponse.json({ error: 'Product name is required.' }, { status: 400 });
  }
  if (!amountNgn || typeof amountNgn !== 'number' || amountNgn <= 0) {
    return NextResponse.json({ error: 'Amount (NGN) must be a positive number.' }, { status: 400 });
  }
  if (!estimatedDeliveryDays || typeof estimatedDeliveryDays !== 'number' || estimatedDeliveryDays <= 0) {
    return NextResponse.json({ error: 'Estimated delivery days required.' }, { status: 400 });
  }
  if (!sellerWallet || typeof sellerWallet !== 'string') {
    return NextResponse.json({ error: 'Seller Solana wallet address is required.' }, { status: 400 });
  }

  let sellerPubkey: PublicKey;
  try {
    sellerPubkey = new PublicKey(sellerWallet);
  } catch {
    return NextResponse.json({ error: 'Seller wallet is not a valid Solana address.' }, { status: 400 });
  }

  // Get live exchange rate and calculate USDC equivalent
  let rate;
  try {
    rate = await getNgnUsdcRate();
  } catch {
    return NextResponse.json({ error: 'Could not fetch exchange rate. Try again in a moment.' }, { status: 502 });
  }
  const amountUsdc  = ngnToUsdc(amountNgn, rate);
  const amountUnits = usdcToUnits(amountUsdc);

  // Generate unique code
  let code = generateCode();
  for (let i = 0; i < 5; i++) {
    if (!(await prisma.paymentRequest.findUnique({ where: { code } }))) break;
    code = generateCode();
  }

  // Create on-chain escrow account BEFORE writing to Postgres
  try {
    await sendInitializeOrder(sellerPubkey, code, amountUnits);
  } catch (err: any) {
    console.error('Solana initialize_order failed:', err);
    return NextResponse.json(
      { error: 'Failed to create on-chain escrow. Check your Solana config and try again.' },
      { status: 502 }
    );
  }

  const order = await prisma.paymentRequest.create({
    data: {
      code,
      productName,
      productDescription: productDescription ?? '',
      amountNgn,
      amountUsdc,
      estimatedDeliveryDays,
      buyerName: buyerName || null,
      sellerWallet,
      status: 'CREATED',
    },
  });

  return NextResponse.json({ code: order.code }, { status: 201 });
}
