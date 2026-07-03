// This route is superseded by pay-init and pay-verify.
// It is kept as a stub so existing bookmarks return a clear error
// rather than a 404.
import { NextRequest, NextResponse } from 'next/server';

export async function GET(_req: NextRequest, { params }: { params: { code: string } }) {
  return NextResponse.json(
    { error: 'Use /api/requests/' + params.code + '/pay-init to start a payment.' },
    { status: 410 }
  );
}

export async function POST(_req: NextRequest, { params }: { params: { code: string } }) {
  return NextResponse.json(
    { error: 'Use /api/requests/' + params.code + '/pay-verify to verify a payment.' },
    { status: 410 }
  );
}
