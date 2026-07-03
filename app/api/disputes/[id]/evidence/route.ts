import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const VALID_TYPES = ['photo', 'tracking_proof', 'chat_screenshot', 'note'];
// Keep evidence payloads small since they're stored directly in the database
// for this MVP. Swap for real object storage (S3, R2, etc.) before production.
const MAX_CONTENT_LENGTH = 3_500_000; // ~3.5MB, enough for a compressed photo as a data URL

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const dispute = await prisma.dispute.findUnique({ where: { id: params.id } });
  if (!dispute) {
    return NextResponse.json({ error: 'Dispute not found.' }, { status: 404 });
  }
  if (dispute.resolution) {
    return NextResponse.json({ error: 'This dispute has already been resolved.' }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));
  const { type, submittedBy, content } = body ?? {};

  if (!VALID_TYPES.includes(type)) {
    return NextResponse.json({ error: 'Invalid evidence type.' }, { status: 400 });
  }
  if (submittedBy !== 'buyer' && submittedBy !== 'seller') {
    return NextResponse.json({ error: 'submittedBy must be "buyer" or "seller".' }, { status: 400 });
  }
  if (!content || typeof content !== 'string') {
    return NextResponse.json({ error: 'Evidence content is required.' }, { status: 400 });
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ error: 'File is too large. Please use a smaller image.' }, { status: 400 });
  }

  const evidence = await prisma.evidence.create({
    data: { disputeId: dispute.id, type, submittedBy, content },
  });

  return NextResponse.json({ evidence }, { status: 201 });
}
