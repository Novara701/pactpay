'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Seal } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';

type OrderView = {
  code:                  string;
  productName:           string;
  productDescription:    string;
  amountNgn:             number;
  amountUsdc:            number;
  estimatedDeliveryDays: number;
  sellerWallet:          string;
  status:                string;
};

export function PayClient({ order }: { order: OrderView }) {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const fmtNgn  = `₦${order.amountNgn.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
  const fmtUsdc = `${order.amountUsdc.toFixed(2)} USDC`;

  // Already paid or further along
  if (order.status !== 'CREATED') {
    return (
      <div className="mt-10 text-center py-12">
        <div className="flex justify-center mb-8">
          <Seal label="Funds Secured" sublabel={order.productName} tone="seal" size={180} />
        </div>
        <Card className="max-w-sm mx-auto elevated p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">Payment received</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              This order has already been paid and is currently being processed.
            </p>
            <Link
              href={`/order/${order.code}`}
              className="inline-flex items-center justify-center gap-2 bg-ink text-vault px-6 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98]"
            >
              Track this order →
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res  = await fetch(`/api/requests/${order.code}/pay-init`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not initialize payment. Please try again.');
        return;
      }
      // Redirect to Paystack checkout — buyer pays in Naira here
      window.location.href = json.authorizationUrl;
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-brass uppercase mb-2">
            Secure payment request
          </p>
          <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-3">
            {order.productName}
          </h1>
          {order.productDescription && (
            <p className="text-ink-light leading-relaxed mb-6">
              {order.productDescription}
            </p>
          )}
        </div>
      </div>

      {/* Order summary */}
      <Card className="elevated mb-10">
        <CardHeader className="pb-6">
          <CardTitle className="text-sm">Order summary</CardTitle>
        </CardHeader>
        <CardContent className="pb-0 space-y-0">
          <Row label="Amount" value={fmtNgn} highlight />
          <Row label="Held in escrow as" value={fmtUsdc} mono />
          <Row label="Estimated delivery" value={`${order.estimatedDeliveryDays} day${order.estimatedDeliveryDays === 1 ? '' : 's'}`} />
          <Row label="Escrow protection" value="Funds locked until you confirm delivery" />
        </CardContent>
      </Card>

      {/* How it works box */}
      <Card className="mb-10">
        <CardHeader className="pb-6 flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brass/10 text-brass">
            ℹ
          </div>
          <div>
            <CardTitle className="text-sm">How this works</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pb-0 space-y-4">
          <p className="text-sm text-ink-light leading-relaxed">
            <span className="text-ink font-medium">How this works:</span> You pay{' '}
            <strong>{fmtNgn}</strong> through a secure checkout. Your money is
            immediately converted to USDC and locked in a smart contract — the
            seller can’t touch it yet.
          </p>
          <p className="text-sm text-ink-light leading-relaxed">
            Once you receive the product and click <em>Confirm Delivery</em>,
            the funds are automatically released to the seller. If anything goes
            wrong, you can open a dispute instead and a PactPay admin will
            review both sides.
          </p>
        </CardContent>
      </Card>

      {/* Payment form */}
      <Card className="elevated">
        <CardHeader className="pb-6">
          <CardTitle className="text-sm">Complete payment</CardTitle>
        </CardHeader>
        <CardContent className="pb-0 space-y-6">
          <form onSubmit={handlePay} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-ink" htmlFor="email">
                Your email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full h-11 rounded-lg border border-rule bg-vault px-4 py-2.5 placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass"
              />
              <p className="text-xs text-ink-light mt-2">
                Used for your payment receipt. We don’t spam.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ink text-vault px-8 py-4 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50 text-lg"
            >
              {loading ? 'Redirecting to checkout…' : `Pay ${fmtNgn} securely`}
            </button>

            <p className="text-xs text-center text-ink-light">
              Powered by Paystack · Funds locked by Solana smart contract
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, mono, highlight }: {
  label: string; value: string; mono?: boolean; highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between py-4 border-b border-rule/60 last:border-b-0">
      <dt className="text-ink-light text-sm">{label}</dt>
      <dd className={`text-right ${mono ? 'font-mono text-sm' : ''} ${highlight ? 'font-semibold text-lg text-ink' : 'text-sm text-ink-light'}`}>
        {value}
      </dd>
    </div>
  );
}
