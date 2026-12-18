'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Info, Lock, AlertCircle } from 'lucide-react';
import {
  Seal,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Input,
  Button,
} from '@/components/ui';
import { ArrowDiagonal } from '@/components/MotionPrimitives';
import { saveRecentDeal } from '@/components/InteractiveTools';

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

  useEffect(() => {
    saveRecentDeal({
      code: order.code,
      productName: order.productName,
      amountNgn: order.amountNgn,
      role: 'buyer',
      savedAt: Date.now(),
    });
  }, [order.code, order.productName, order.amountNgn]);

  if (order.status !== 'CREATED') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 text-center py-8"
      >
        <div className="flex justify-center mb-8">
          <Seal label="Funds Secured" sublabel={order.productName} tone="seal" size={184} />
        </div>
        <Card variant="elevated" className="max-w-md mx-auto p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">Payment already received</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light text-sm mb-6 leading-relaxed">
              This order has already been funded into escrow and is currently in progress.
            </p>
            <Link
              href={`/order/${order.code}`}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-white transition-all"
            >
              <span>Track this order</span>
              <ArrowDiagonal className="w-4 h-4" />
            </Link>
          </CardContent>
        </Card>
      </motion.div>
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
      window.location.href = json.authorizationUrl;
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="warning">Secure Payment Request</Badge>
          <span className="font-mono text-xs text-ink-muted">#{order.code}</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
          {order.productName}
        </h1>
        {order.productDescription && (
          <p className="text-ink-light leading-relaxed max-w-xl">
            {order.productDescription}
          </p>
        )}
      </div>

      {/* Order summary */}
      <Card variant="elevated" className="p-6 sm:p-8">
        <CardHeader className="pb-4 border-b border-white/[0.08]">
          <CardTitle className="text-sm font-mono uppercase tracking-widest text-ink-light">
            Escrow Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-0 pt-2">
          <Row label="Amount due" value={fmtNgn} highlight />
          <Row label="Locked in escrow as" value={fmtUsdc} mono accent />
          <Row
            label="Estimated delivery"
            value={`${order.estimatedDeliveryDays} day${order.estimatedDeliveryDays === 1 ? '' : 's'}`}
          />
          <Row
            label="Escrow protection"
            value="Funds locked until you confirm delivery"
          />
        </CardContent>
      </Card>

      {/* How this works */}
      <Card className="p-6 sm:p-7">
        <div className="flex items-start gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brass/30 bg-brass/10 text-brass">
            <Info className="w-4 h-4" />
          </div>
          <div className="space-y-2.5 text-sm text-ink-light leading-relaxed">
            <p className="font-medium text-ink">How your payment is protected</p>
            <p>
              You pay <strong className="text-ink">{fmtNgn}</strong> via Paystack checkout. Your funds are immediately converted to{' '}
              <span className="font-mono text-seal">{fmtUsdc}</span> and locked inside a Solana smart contract — the seller cannot withdraw them yet.
            </p>
            <p>
              Once you receive the item and click <em className="text-ink">Confirm Delivery</em>, the funds release to the seller. If anything goes wrong, you can open a dispute and submit evidence for admin review.
            </p>
          </div>
        </div>
      </Card>

      {/* Payment form */}
      <Card variant="elevated" className="p-6 sm:p-8">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Complete checkout</CardTitle>
        </CardHeader>
        <CardContent className="pb-0">
          <form onSubmit={handlePay} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-ink" htmlFor="email">
                Your email address
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="h-12"
              />
              <p className="text-xs text-ink-light mt-2">
                Used only for your Paystack receipt and order updates.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" disabled={loading} size="lg" className="w-full">
              <Lock className="w-4 h-4" />
              <span>{loading ? 'Redirecting to Paystack…' : `Pay ${fmtNgn} securely`}</span>
            </Button>

            <p className="flex items-center justify-center gap-2 text-xs font-mono text-ink-muted pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-seal" />
              Powered by Paystack · Locked in Solana Escrow
            </p>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Row({
  label,
  value,
  mono,
  highlight,
  accent,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3.5 border-b border-white/[0.06] last:border-b-0">
      <dt className="text-ink-light text-sm">{label}</dt>
      <dd
        className={`text-right ${mono ? 'font-mono text-sm' : ''} ${
          highlight
            ? 'font-semibold text-lg sm:text-xl text-ink'
            : accent
            ? 'text-seal font-medium'
            : 'text-sm text-ink'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
