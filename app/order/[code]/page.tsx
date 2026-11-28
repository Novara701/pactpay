import Link from 'next/link';
import { prisma } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { BuyerTrackingClient } from './BuyerTrackingClient';

export default async function OrderPage({ params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Card className="mx-auto max-w-md elevated p-10">
          <CardHeader>
            <CardTitle className="text-xl">Order not found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              No order found for this link. Double-check the link the seller sent you.
            </p>
            <Link href="/" className="underline underline-offset-4 hover:text-ink transition-colors">
              Back to PactPay
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (order.status === 'CREATED') {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Card className="mx-auto max-w-md elevated p-10">
          <CardHeader>
            <CardTitle className="text-xl">Payment hasn’t been made yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              Once the buyer pays, tracking will appear here.
            </p>
            <Link
              href={`/pay/${order.code}`}
              className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-ink transition-colors"
            >
              Go to the payment page →
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16 sm:py-20">
      <div className="flex items-center gap-2 mb-8">
        <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
          ← PactPay
        </Link>
      </div>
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
