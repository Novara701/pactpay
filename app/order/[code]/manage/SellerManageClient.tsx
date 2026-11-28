'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Seal } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, Button, Badge } from '@/components/ui';
import { statusLabel, type OrderStatus } from '@/lib/status';

type OrderView = {
  code:           string;
  productName:    string;
  amountNgn:      number;
  amountUsdc:     number;
  status:         string;
  courier:        string | null;
  trackingNumber: string | null;
};

export function SellerManageClient({ order: initial }: { order: OrderView }) {
  const [order, setOrder]   = useState(initial);
  const [working, setWorking] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [shipForm, setShipForm] = useState({
    courier: '', trackingNumber: '', shippingDate: '',
  });

  const fmtNgn  = `₦${order.amountNgn.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
  const fmtUsdc = `${order.amountUsdc.toFixed(2)} USDC`;

  async function advance(body?: Record<string, string>) {
    setError(null);
    setWorking(true);
    try {
      const res  = await fetch(`/api/requests/${order.code}/status`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body ?? {}),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error || 'Could not update status.'); return; }
      setOrder(o => ({ ...o, ...json.order }));
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setWorking(false);
    }
  }

  function handleShipSubmit(e: React.FormEvent) {
    e.preventDefault();
    advance(shipForm);
  }

  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-brass uppercase mb-2">Manage order</p>
          <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-3">{order.productName}</h1>
          <p className="text-ink-light text-sm mb-0">
            {fmtNgn} collected by Paystack → {fmtUsdc} locked in escrow
          </p>
        </div>
        <Badge
          variant={order.status === 'FUNDS_LOCKED' || order.status === 'SHIPPED' || order.status === 'IN_TRANSIT' ? 'success' : 'default'}
          className="text-[10px]"
        >
          {statusLabel(order.status as OrderStatus)}
        </Badge>
      </div>

      <Card className="mb-8">
        <CardHeader className="pb-6">
          <CardTitle className="text-sm">Current status</CardTitle>
        </CardHeader>
        <CardContent className="pb-0">
          <p className="font-medium text-ink">{statusLabel(order.status as OrderStatus)}</p>
        </CardContent>
      </Card>

      {error && <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm mb-8">{error}</div>}

      {order.status === 'CREATED' && (
        <Card className="mb-8">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">Waiting for payment</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light">
              Waiting for the buyer to pay. This page updates once they do.
            </p>
          </CardContent>
        </Card>
      )}

      {order.status === 'FUNDS_LOCKED' && (
        <Card className="mb-8">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">Add shipping details</CardTitle>
            <CardDescription className="mt-3 mb-0">Funds are secured in escrow. Enter shipping details to proceed.</CardDescription>
          </CardHeader>
          <CardContent className="pb-0 space-y-6">
            <form onSubmit={handleShipSubmit} className="space-y-5">
              <Field label="Courier" value={shipForm.courier}
                onChange={v => setShipForm(f => ({ ...f, courier: v }))} required />
              <Field label="Tracking number" value={shipForm.trackingNumber}
                onChange={v => setShipForm(f => ({ ...f, trackingNumber: v }))} required />
              <Field label="Shipping date" type="date" value={shipForm.shippingDate}
                onChange={v => setShipForm(f => ({ ...f, shippingDate: v }))} required />
              <button type="submit" disabled={working}
                className="w-full bg-ink text-vault px-5 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50">
                {working ? 'Saving…' : 'Mark as shipped'}
              </button>
            </form>
          </CardContent>
        </Card>
      )}

      {order.status === 'SHIPPED' && (
        <Card className="mb-8">
          <CardHeader className="pb-6 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-seal/10 text-seal-dark">
              🚚
            </div>
            <CardTitle className="text-sm">Shipped</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light text-sm mb-6">
              Shipped via {order.courier} · {order.trackingNumber}
            </p>
            <button onClick={() => advance()} disabled={working}
              className="w-full bg-ink text-vault px-5 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50">
              {working ? 'Updating…' : 'Mark in transit'}
            </button>
          </CardContent>
        </Card>
      )}

      {order.status === 'IN_TRANSIT' && (
        <Card className="mb-8">
          <CardHeader className="pb-6 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-seal/10 text-seal-dark">
              🚛
            </div>
            <CardTitle className="text-sm">In transit</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light text-sm mb-6">
              In transit via {order.courier} · {order.trackingNumber}
            </p>
            <button onClick={() => advance()} disabled={working}
              className="w-full bg-ink text-vault px-5 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50">
              {working ? 'Updating…' : 'Mark delivered'}
            </button>
          </CardContent>
        </Card>
      )}

      {order.status === 'DELIVERED' && (
        <Card className="mb-8">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">Delivered</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light">
              Marked as delivered. Waiting for the buyer to confirm receipt.
              Once they confirm, {fmtUsdc} is released to your wallet automatically.
            </p>
          </CardContent>
        </Card>
      )}

      {order.status === 'CONFIRMED' && (
        <div className="mt-10 text-center py-12">
          <div className="flex justify-center mb-8">
            <Seal label="Confirmed" sublabel={order.productName} tone="seal" size={170} />
          </div>
          <Card className="max-w-sm mx-auto elevated p-8 text-center">
            <CardHeader>
              <CardTitle className="text-xl">Delivery confirmed</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-ink-light mb-6">
                Buyer confirmed delivery. {fmtUsdc} has been released to your Solana wallet.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {['DISPUTED', 'RESOLVED_RELEASE', 'RESOLVED_REFUND'].includes(order.status) && (
        <Card className="mb-8">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">Dispute details</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink-light mb-4">{statusLabel(order.status as OrderStatus)}</p>
            <Link
              href={`/dispute/${order.code}?role=seller`}
              className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-ink transition-colors"
            >
              View dispute details →
            </Link>
          </CardContent>
        </Card>
      )}

      {['FUNDS_LOCKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(order.status) && (
        <div className="mt-8 pt-6 border-t border-rule/60">
          <a href={`/dispute/${order.code}?role=seller`}
            className="text-sm text-rust underline underline-offset-4 hover:text-rust/80 transition-colors">
            Something wrong with this order? Open a dispute
          </a>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2 text-ink">{label}</label>
      <input type={type} value={value} required={required}
        onChange={e => onChange(e.target.value)}
        className="w-full h-11 rounded-lg border border-rule bg-vault px-4 py-2.5 focus:border-brass focus:ring-1 focus:ring-brass" />
    </div>
  );
}
