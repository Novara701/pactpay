import Link from 'next/link';
import { prisma } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { PayClient } from './PayClient';

export default async function PayPage({ params }: { params: { code: string } }) {
  const order = await prisma.paymentRequest.findUnique({ where: { code: params.code } });

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Card className="mx-auto max-w-md elevated p-10">
          <CardHeader>
            <CardTitle className="text-xl">This payment link doesn’t exist</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              Double-check the link the seller sent you.
            </p>
            <Link href="/" className="underline underline-offset-4 hover:text-ink transition-colors">
              Back to PactPay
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
