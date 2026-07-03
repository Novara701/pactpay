import Link from 'next/link';
import { prisma } from '@/lib/db';
import { SellerManageClient } from './SellerManageClient';

export default async function ManagePage({ params }: { params: { code: string } }) {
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

  return (
    <main className="mx-auto max-w-xl px-6 py-16 sm:py-20">
      <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
        ← PactPay
      </Link>
      <SellerManageClient
        order={{
          code:          order.code,
          productName:   order.productName,
          amountNgn:     order.amountNgn,
          amountUsdc:    order.amountUsdc,
          status:        order.status,
          courier:       order.courier,
          trackingNumber: order.trackingNumber,
        }}
      />
    </main>
  );
}
