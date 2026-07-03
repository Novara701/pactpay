import Link from 'next/link';
import { prisma } from '@/lib/db';
import { BuyerTrackingClient } from './BuyerTrackingClient';

export default async function OrderPage({ params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <p className="font-mono text-xs tracking-[0.2em] text-rust uppercase mb-3">Not found</p>
        <h1 className="font-display text-2xl mb-3">No order found for this link</h1>
        <Link href="/" className="underline underline-offset-4">Back to PactPay</Link>
      </main>
    );
  }

  if (order.status === 'CREATED') {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <p className="font-mono text-xs tracking-[0.2em] text-brass-dark uppercase mb-3">Not yet paid</p>
        <h1 className="font-display text-2xl mb-3">Payment hasn&apos;t been made yet</h1>
        <p className="text-ink-light mb-8">Once the buyer pays, tracking will appear here.</p>
        <a href={`/pay/${order.code}`} className="underline underline-offset-4">Go to the payment page →</a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-16 sm:py-20">
      <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
        ← PactPay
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
