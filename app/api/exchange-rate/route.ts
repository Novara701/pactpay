import { NextResponse } from 'next/server';
import { getNgnUsdcRate } from '@/lib/exchange-rate';

// GET /api/exchange-rate
// Returns the live NGN/USDC rate for the create form's live preview
export async function GET() {
  try {
    const rate = await getNgnUsdcRate();
    return NextResponse.json(rate);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}
