import Link from 'next/link';
import { prisma } from '@/lib/db';
import { PayClient } from './PayClient';

export default async function PayPage({ params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <p className="font-mono text-xs tracking-[0.2em] text-rust uppercase mb-3">Not found</p>
        <h1 className="font-display text-2xl mb-3">This payment link doesn't exist</h1>
        <p className="text-ink-light mb-8">Double-check the link the seller sent you.</p>
        <Link href="/" className="underline underline-offset-4">Back to PactPay</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-16 sm:py-20">
      <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
        ← PactPay
      </Link>
      <PayClient
        order={{
          code:                  order.code,
          productName:           order.productName,
          productDescription:    order.productDescription,
          amountNgn:             order.amountNgn,
          amountUsdc:            order.amountUsdc,
          estimatedDeliveryDays: order.estimatedDeliveryDays,
          sellerWallet:          order.sellerWallet,
          status:                order.status,
        }}
      />
    </main>
  );
}
