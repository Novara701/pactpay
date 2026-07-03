'use client';

import { useState } from 'react';
import { Seal } from '@/components/Seal';
import { StatusTimeline } from '@/components/StatusTimeline';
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
        setError(json.error || 'Couldn\u2019t confirm delivery.');
        return;
      }
      setOrder((o) => ({ ...o, status: 'CONFIRMED' }));
    } catch {
      setError('Couldn\u2019t reach the server. Check your connection and try again.');
    } finally {
      setWorking(false);
    }
  }

  if (order.status === 'CONFIRMED') {
    return (
      <div className="mt-10 text-center py-10">
        <div className="flex justify-center mb-6">
          <Seal label="Confirmed" sublabel={order.productName} tone="seal" size={170} />
        </div>
        <p className="text-ink-light">Delivery confirmed. Funds have been released to the seller.</p>
      </div>
    );
  }

  if (order.status === 'DISPUTED' || order.status === 'RESOLVED_RELEASE' || order.status === 'RESOLVED_REFUND') {
    return (
      <div className="mt-10 text-center py-10">
        <div className="flex justify-center mb-6">
          <Seal
            label={order.status === 'DISPUTED' ? 'Under Review' : 'Resolved'}
            sublabel={order.productName}
            tone={order.status === 'RESOLVED_REFUND' ? 'rust' : order.status === 'DISPUTED' ? 'brass' : 'seal'}
            size={170}
          />
        </div>
        <p className="text-ink-light mb-6">{statusLabel(order.status as OrderStatus)}</p>
        <a href={`/dispute/${order.code}`} className="underline underline-offset-4">
          View dispute details →
        </a>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="font-mono text-xs tracking-[0.2em] text-brass-dark uppercase mb-2">Tracking</p>
      <h1 className="font-display text-3xl mb-8">{order.productName}</h1>

      <StatusTimeline status={order.status as OrderStatus} />

      {(order.courier || order.trackingNumber) && (
        <div className="mt-6 mb-2 text-sm text-ink-light">
          <p>{order.courier}{order.courier && order.trackingNumber ? ' · ' : ''}{order.trackingNumber}</p>
        </div>
      )}

      {error && <p className="text-rust text-sm mt-4">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        {canConfirmDelivery(order.status as OrderStatus) && (
          <button
            onClick={handleConfirm}
            disabled={working}
            className="flex-1 bg-ink text-paper px-5 py-3 font-medium hover:bg-ink/90 transition-colors disabled:opacity-50"
          >
            {working ? 'Confirming…' : 'Confirm delivery'}
          </button>
        )}
        {canOpenDispute(order.status as OrderStatus) && (
          <a
            href={`/dispute/${order.code}?role=buyer`}
            className="flex-1 text-center border border-rust text-rust px-5 py-3 font-medium hover:bg-rust hover:text-paper transition-colors"
          >
            Open dispute
          </a>
        )}
      </div>
    </div>
  );
}
