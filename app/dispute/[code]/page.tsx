import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { DisputeClient } from './DisputeClient';

export default async function DisputePage({ params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({
    where: { code: params.code },
    include: { dispute: { include: { evidence: { orderBy: { createdAt: 'asc' } } } } },
  });

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <Card variant="elevated" className="mx-auto max-w-md p-8 sm:p-10">
          <CardHeader>
            <CardTitle className="text-xl">No order found for this link</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-white transition-colors"
            >
              Back to PactPay
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-5 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-ink-light hover:text-ink transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to PactPay</span>
      </Link>
      <DisputeClient
        order={{
          code: order.code,
          productName: order.productName,
          status: order.status,
        }}
        dispute={
          order.dispute
            ? {
                id: order.dispute.id,
                openedBy: order.dispute.openedBy,
                reason: order.dispute.reason,
                resolution: order.dispute.resolution,
                evidence: order.dispute.evidence.map((e) => ({
                  id: e.id,
                  type: e.type,
                  submittedBy: e.submittedBy,
                  content: e.content,
                  createdAt: e.createdAt.toISOString(),
                })),
              }
            : null
        }
      />
    </main>
  );
}
