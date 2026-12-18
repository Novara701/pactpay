'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, RefreshCw, Copy, Check, AlertCircle, ShieldAlert } from 'lucide-react';
import { Seal, Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';
import { StatusTimeline } from '@/components/StatusTimeline';
import { ArrowDiagonal } from '@/components/MotionPrimitives';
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
  const [refreshing, setRefreshing] = useState(false);
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/requests/${order.code}`);
      const json = await res.json();
      if (res.ok && json.order) {
        setOrder((o) => ({ ...o, ...json.order }));
      }
    } catch {
      // silent refresh fallback
    } finally {
      setRefreshing(false);
    }
  }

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
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center py-8">
        <div className="flex justify-center mb-8">
          <Seal label="Confirmed" sublabel={order.productName} tone="seal" size={184} />
        </div>
        <Card variant="elevated" className="max-w-md mx-auto p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">Delivery confirmed</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-sm text-ink-light leading-relaxed">
              Escrow funds have been released to the seller’s Solana wallet.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (order.status === 'DISPUTED' || order.status === 'RESOLVED_RELEASE' || order.status === 'RESOLVED_REFUND') {
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center py-8">
        <div className="flex justify-center mb-8">
          <Seal
            label={order.status === 'DISPUTED' ? 'Under Review' : 'Resolved'}
            sublabel={order.productName}
            tone={order.status === 'RESOLVED_REFUND' ? 'rust' : order.status === 'DISPUTED' ? 'brass' : 'seal'}
            size={184}
          />
        </div>
        <Card variant="elevated" className="max-w-md mx-auto p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">
              {order.status === 'DISPUTED' ? 'Dispute opened' : 'Dispute resolved'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-sm text-ink-light mb-6">{statusLabel(order.status as OrderStatus)}</p>
            <Link
              href={`/dispute/${order.code}`}
              className="group inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-white transition-all"
            >
              <span>View dispute details</span>
              <ArrowDiagonal className="w-4 h-4" />
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.22em] text-brass uppercase mb-2">
            Order Tracking · #{order.code}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
            {order.productName}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Badge variant={order.status === 'FUNDS_LOCKED' ? 'success' : 'warning'}>
            {statusLabel(order.status as OrderStatus)}
          </Badge>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-ink-light hover:text-ink transition-colors"
            title="Refresh order status"
            aria-label="Refresh order status"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <Card variant="elevated" className="p-6 sm:p-8">
        <CardHeader className="pb-4 border-b border-white/[0.08]">
          <CardTitle className="text-sm font-mono uppercase tracking-widest text-ink-light">
            Order Journey
          </CardTitle>
        </CardHeader>
        <CardContent className="pb-0 pt-2">
          <StatusTimeline status={order.status as OrderStatus} />
        </CardContent>
      </Card>

      {(order.courier || order.trackingNumber) && (
        <Card className="p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-seal/30 bg-seal-light text-seal">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Shipping Details
                </p>
                <p className="text-sm sm:text-base font-medium text-ink">
                  {order.courier}
                  {order.courier && order.trackingNumber ? ' · ' : ''}
                  <span className="font-mono text-seal">{order.trackingNumber}</span>
                </p>
              </div>
            </div>

            {order.trackingNumber && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(order.trackingNumber || '');
                  setCopiedTracking(true);
                  setTimeout(() => setCopiedTracking(false), 1600);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs text-ink-light hover:text-ink transition-colors"
              >
                {copiedTracking ? <Check className="w-3.5 h-3.5 text-seal" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTracking ? 'Copied' : 'Copy ID'}</span>
              </button>
            )}
          </div>
        </Card>
      )}

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {canConfirmDelivery(order.status as OrderStatus) && (
          <Button
            onClick={handleConfirm}
            disabled={working}
            variant="success"
            size="lg"
            className="flex-1"
          >
            {working ? 'Confirming delivery…' : 'Confirm delivery & release funds'}
          </Button>
        )}
        {canOpenDispute(order.status as OrderStatus) && (
          <Link
            href={`/dispute/${order.code}?role=buyer`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-rust/40 bg-rustLight px-6 py-4 text-base font-medium text-rust hover:bg-rust/20 transition-all"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Open dispute</span>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
