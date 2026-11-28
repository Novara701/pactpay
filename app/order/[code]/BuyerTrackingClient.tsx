'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Seal } from '@/components/ui';
import { StatusTimeline } from '@/components/StatusTimeline';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';
import { canConfirmDelivery, canOpenDispute, statusLabel, type OrderStatus } from '@/lib/status';

type OrderView = {
  code: string;
  productName: string;
  status: string;
  courier: string | null;
  trackingNumber: string | null;
};

export function BuyerTrackingClient({ order: initial }: { order: OrderView }) {
  const [order, setOrder] = useState(initial);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setError(null);
    setWorking(true);
    try {
      const res = await fetch(`/api/requests/${order.code}/confirm`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Couldn’t confirm delivery.');
        return;
      }
      setOrder((o) => ({ ...o, status: 'CONFIRMED' }));
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.');
    } finally {
      setWorking(false);
    }
  }

  if (order.status === 'CONFIRMED') {
    return (
      <div className="mt-10 text-center py-12">
        <div className="flex justify-center mb-8">
          <Seal label="Confirmed" sublabel={order.productName} tone="seal" size={180} />
        </div>
        <Card className="max-w-sm mx-auto elevated p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">Delivery confirmed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              Funds have been released to the seller.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (order.status === 'DISPUTED' || order.status === 'RESOLVED_RELEASE' || order.status === 'RESOLVED_REFUND') {
    return (
      <div className="mt-10 text-center py-12">
        <div className="flex justify-center mb-8">
          <Seal
            label={order.status === 'DISPUTED' ? 'Under Review' : 'Resolved'}
            sublabel={order.productName}
            tone={order.status === 'RESOLVED_REFUND' ? 'rust' : order.status === 'DISPUTED' ? 'brass' : 'seal'}
            size={180}
          />
        </div>
        <Card className="max-w-sm mx-auto elevated p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">{order.status === 'DISPUTED' ? 'Dispute opened' : 'Dispute resolved'}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">{statusLabel(order.status as OrderStatus)}</p>
            <Link
              href={`/dispute/${order.code}`}
              className="inline-flex items-center gap-2 underline underline-offset-4 hover:text-ink transition-colors"
            >
              View dispute details →
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between mb-8">
        <div>
          <p className="font-mono text-xs tracking-[0.2em] text-brass uppercase mb-2">Order tracking</p>
          <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-3">{order.productName}</h1>
        </div>
        <Badge
          variant={order.status === 'FUNDS_LOCKED' ? 'success' : 'default'}
          className="text-[10px]"
        >
          {statusLabel(order.status as OrderStatus)}
        </Badge>
      </div>

      <Card className="mb-8">
        <CardHeader className="pb-6">
          <CardTitle className="text-sm">Order journey</CardTitle>
        </CardHeader>
        <CardContent className="pb-0">
          <StatusTimeline status={order.status as OrderStatus} />
        </CardContent>
      </Card>

      {(order.courier || order.trackingNumber) && (
        <Card className="mb-8">
          <CardHeader className="pb-6 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-seal/10 text-seal-dark">
              📦
            </div>
            <CardTitle className="text-sm">Shipping</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-sm text-ink-light">
              {order.courier}{order.courier && order.trackingNumber ? ' · ' : ''}{order.trackingNumber}
            </p>
          </CardContent>
        </Card>
      )}

      {error && <p className="text-rust text-sm mb-8">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        {canConfirmDelivery(order.status as OrderStatus) && (
          <button
            onClick={handleConfirm}
            disabled={working}
            className="flex-1 bg-ink text-vault px-6 py-4 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50 text-lg"
          >
            {working ? 'Confirming…' : 'Confirm delivery'}
          </button>
        )}
        {canOpenDispute(order.status as OrderStatus) && (
          <a
            href={`/dispute/${order.code}?role=buyer`}
            className="flex-1 text-center border border-rust text-rust px-6 py-4 font-medium rounded-xl hover:bg-rustLight transition-all duration-200 smooth active:scale-[0.98] text-lg"
          >
            Open dispute
          </a>
        )}
      </div>
    </div>
  );
}

