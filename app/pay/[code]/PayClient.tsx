'use client';

import { useState } from 'react';
import { Seal } from '@/components/Seal';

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
      <div className="mt-10 text-center py-10">
        <div className="flex justify-center mb-6">
          <Seal label="Funds Secured" sublabel={order.productName} tone="seal" size={170} />
        </div>
        <p className="text-ink-light mb-6">
          This order has already been paid and is currently being processed.
        </p>
        <a
          href={`/order/${order.code}`}
          className="inline-flex items-center justify-center bg-ink text-paper px-6 py-3 font-medium hover:bg-ink/90 transition-colors"
        >
          Track this order →
        </a>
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
      <p className="font-mono text-xs tracking-[0.2em] text-brass-dark uppercase mb-2">
        Secure payment request
      </p>
      <h1 className="font-display text-3xl mb-6">{order.productName}</h1>

      {order.productDescription && (
        <p className="text-ink-light leading-relaxed mb-6">{order.productDescription}</p>
      )}

      {/* Order summary */}
      <dl className="mb-8">
        <Row label="Amount" value={fmtNgn} highlight />
        <Row label="Held in escrow as" value={fmtUsdc} mono />
        <Row label="Estimated delivery" value={`${order.estimatedDeliveryDays} day${order.estimatedDeliveryDays === 1 ? '' : 's'}`} />
        <Row label="Escrow protection" value="Funds locked until you confirm delivery" />
      </dl>

      {/* How it works box */}
      <div className="border border-rule p-5 mb-7 text-sm text-ink-light leading-relaxed space-y-2">
        <p>
          <span className="text-ink font-medium">How this works:</span> You pay{' '}
          <strong>{fmtNgn}</strong> through a secure checkout. Your money is
          immediately converted to USDC and locked in a smart contract — the
          seller can't touch it yet.
        </p>
        <p>
          Once you receive the product and click <em>Confirm Delivery</em>, the
          funds are automatically released to the seller. If anything goes wrong,
          you can open a dispute instead and a PactPay admin will review both
          sides.
        </p>
      </div>

      {/* Payment form */}
      <form onSubmit={handlePay} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5" htmlFor="email">
            Your email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className="w-full border border-rule bg-transparent px-3 py-2.5 placeholder:text-ink-light/50"
          />
          <p className="text-xs text-ink-light mt-1.5">
            Used for your payment receipt. We don't spam.
          </p>
        </div>

        {error && <p className="text-rust text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-ink text-paper px-6 py-3.5 font-medium hover:bg-ink/90 transition-colors disabled:opacity-50 text-lg"
        >
          {loading ? 'Redirecting to checkout…' : `Pay ${fmtNgn} securely`}
        </button>

        <p className="text-xs text-center text-ink-light">
          Powered by Paystack · Funds locked by Solana smart contract
        </p>
      </form>
    </div>
  );
}

function Row({ label, value, mono, highlight }: {
  label: string; value: string; mono?: boolean; highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between py-3 ledger-rule">
      <dt className="text-ink-light text-sm">{label}</dt>
      <dd className={`text-right ${mono ? 'font-mono text-sm' : ''} ${highlight ? 'font-semibold text-lg' : ''}`}>
        {value}
      </dd>
    </div>
  );
}
