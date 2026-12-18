import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { BuyerTrackingClient } from './BuyerTrackingClient';

export default async function OrderPage({ params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <Card variant="elevated" className="mx-auto max-w-md p-8 sm:p-10">
          <CardHeader>
            <CardTitle className="text-xl">Order not found</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light text-sm mb-6">
              No order found for this link. Double-check the link the seller sent you.
            </p>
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

  if (order.status === 'CREATED') {
    return (
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <Card variant="elevated" className="mx-auto max-w-md p-8 sm:p-10">
          <CardHeader>
            <CardTitle className="text-xl">Payment hasn’t been made yet</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light text-sm mb-6">
              Once the buyer pays, live tracking will appear here.
            </p>
            <Link
              href={`/pay/${order.code}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-5 py-3 text-sm font-medium text-white shadow-ember"
            >
              Go to payment checkout →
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
      <BuyerTrackingClient
        order={{
          code: order.code,
          productName: order.productName,
          status: order.status,
          courier: order.courier,
          trackingNumber: order.trackingNumber,
        }}
      />
    </main>
  );
}
