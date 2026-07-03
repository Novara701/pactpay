'use client';

import { useState } from 'react';
import { Seal } from '@/components/Seal';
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
      <p className="font-mono text-xs tracking-[0.2em] text-brass-dark uppercase mb-2">
        Manage order
      </p>
      <h1 className="font-display text-3xl mb-1">{order.productName}</h1>
      <p className="text-ink-light text-sm mb-1">
        {fmtNgn} collected by Paystack → {fmtUsdc} locked in escrow
      </p>

      <div className="border border-rule px-5 py-4 mb-8 mt-6">
        <p className="text-sm text-ink-light mb-1">Current status</p>
        <p className="font-medium">{statusLabel(order.status as OrderStatus)}</p>
      </div>

      {error && <p className="text-rust text-sm mb-4">{error}</p>}

      {order.status === 'CREATED' && (
        <p className="text-ink-light">
          Waiting for the buyer to pay. This page updates once they do.
        </p>
      )}

      {order.status === 'FUNDS_LOCKED' && (
        <form onSubmit={handleShipSubmit} className="space-y-5">
          <p className="text-ink-light text-sm">
            Funds are secured in escrow. Enter shipping details to proceed.
          </p>
          <Field label="Courier" value={shipForm.courier}
            onChange={v => setShipForm(f => ({ ...f, courier: v }))} required />
          <Field label="Tracking number" value={shipForm.trackingNumber}
            onChange={v => setShipForm(f => ({ ...f, trackingNumber: v }))} required />
          <Field label="Shipping date" type="date" value={shipForm.shippingDate}
            onChange={v => setShipForm(f => ({ ...f, shippingDate: v }))} required />
          <button type="submit" disabled={working}
            className="w-full bg-ink text-paper px-5 py-3 font-medium hover:bg-ink/90 transition-colors disabled:opacity-50">
            {working ? 'Saving…' : 'Mark as shipped'}
          </button>
        </form>
      )}

      {order.status === 'SHIPPED' && (
        <div>
          <p className="text-ink-light text-sm mb-4">
            Shipped via {order.courier} · {order.trackingNumber}
          </p>
          <button onClick={() => advance()} disabled={working}
            className="w-full bg-ink text-paper px-5 py-3 font-medium hover:bg-ink/90 transition-colors disabled:opacity-50">
            {working ? 'Updating…' : 'Mark in transit'}
          </button>
        </div>
      )}

      {order.status === 'IN_TRANSIT' && (
        <div>
          <p className="text-ink-light text-sm mb-4">
            In transit via {order.courier} · {order.trackingNumber}
          </p>
          <button onClick={() => advance()} disabled={working}
            className="w-full bg-ink text-paper px-5 py-3 font-medium hover:bg-ink/90 transition-colors disabled:opacity-50">
            {working ? 'Updating…' : 'Mark delivered'}
          </button>
        </div>
      )}

      {order.status === 'DELIVERED' && (
        <p className="text-ink-light">
          Marked as delivered. Waiting for the buyer to confirm receipt.
          Once they confirm, {fmtUsdc} is released to your wallet automatically.
        </p>
      )}

      {order.status === 'CONFIRMED' && (
        <div className="text-center py-6">
          <div className="flex justify-center mb-6">
            <Seal label="Confirmed" sublabel={order.productName} tone="seal" size={160} />
          </div>
          <p className="text-ink-light">
            Buyer confirmed delivery. {fmtUsdc} has been released to your Solana wallet.
          </p>
        </div>
      )}

      {['DISPUTED', 'RESOLVED_RELEASE', 'RESOLVED_REFUND'].includes(order.status) && (
        <div>
          <p className="text-ink-light mb-4">{statusLabel(order.status as OrderStatus)}</p>
          <a href={`/dispute/${order.code}?role=seller`} className="underline underline-offset-4">
            View dispute details →
          </a>
        </div>
      )}

      {['FUNDS_LOCKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(order.status) && (
        <div className="mt-8 pt-6 ledger-rule">
          <a href={`/dispute/${order.code}?role=seller`}
            className="text-sm text-rust underline underline-offset-4">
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
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      <input type={type} value={value} required={required}
        onChange={e => onChange(e.target.value)}
        className="w-full border border-rule bg-transparent px-3 py-2.5" />
    </div>
  );
}
