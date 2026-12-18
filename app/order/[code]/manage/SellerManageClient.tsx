'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Truck,
  Package,
  Copy,
  Check,
  Clock,
  AlertCircle,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import {
  Seal,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  Button,
  Badge,
  Input,
} from '@/components/ui';
import { ArrowDiagonal } from '@/components/MotionPrimitives';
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
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [shipForm, setShipForm] = useState({
    courier: '', trackingNumber: '', shippingDate: '',
  });

  const fmtNgn  = `₦${order.amountNgn.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
  const fmtUsdc = `${order.amountUsdc.toFixed(2)} USDC`;

  const payUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/pay/${order.code}`
      : `/pay/${order.code}`;

  async function refreshOrder() {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/requests/${order.code}`);
      const json = await res.json();
      if (res.ok && json.order) setOrder((o) => ({ ...o, ...json.order }));
    } catch {
      // ignore
    } finally {
      setRefreshing(false);
    }
  }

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
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.22em] text-brass uppercase mb-2">
            Seller Management · #{order.code}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink mb-2">
            {order.productName}
          </h1>
          <p className="font-mono text-xs sm:text-sm text-ink-light">
            {fmtNgn} via Paystack → <span className="text-seal">{fmtUsdc}</span> in escrow
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge
            variant={
              ['FUNDS_LOCKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'CONFIRMED'].includes(order.status)
                ? 'success'
                : order.status === 'DISPUTED'
                ? 'destructive'
                : 'warning'
            }
          >
            {statusLabel(order.status as OrderStatus)}
          </Badge>
          <button
            type="button"
            onClick={refreshOrder}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-ink-light hover:text-ink transition-colors"
            title="Refresh order status"
            aria-label="Refresh order status"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Shareable Buyer Link bar */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
              Buyer Payment Link
            </span>
            <p className="font-mono text-xs text-ink truncate">{payUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(payUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-ink hover:border-brass transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-seal" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy link'}</span>
          </button>
        </div>
      </Card>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {order.status === 'CREATED' && (
        <Card variant="elevated" className="p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brass/30 bg-brass/10 text-brass">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink mb-1">Waiting for buyer payment</h2>
              <p className="text-sm text-ink-light leading-relaxed">
                Send the buyer payment link above. Once they pay on Paystack and USDC locks on Solana, you can add shipping details here.
              </p>
            </div>
          </div>
        </Card>
      )}

      {order.status === 'FUNDS_LOCKED' && (
        <Card variant="elevated" className="p-6 sm:p-8">
          <CardHeader className="pb-5 border-b border-white/[0.08] mb-6">
            <CardTitle className="text-xl">Add shipping details</CardTitle>
            <CardDescription>
              Funds are secured in escrow. Enter courier & tracking information to mark this order shipped.
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-0">
            <form onSubmit={handleShipSubmit} className="space-y-5">
              <Field
                label="Courier"
                value={shipForm.courier}
                onChange={(v) => setShipForm((f) => ({ ...f, courier: v }))}
                placeholder="DHL, GIGL, FedEx…"
                required
              />
              <Field
                label="Tracking number"
                value={shipForm.trackingNumber}
                onChange={(v) => setShipForm((f) => ({ ...f, trackingNumber: v }))}
                placeholder="TRK-8829104"
                required
              />
              <Field
                label="Shipping date"
                type="date"
                value={shipForm.shippingDate}
                onChange={(v) => setShipForm((f) => ({ ...f, shippingDate: v }))}
                required
              />
              <Button type="submit" disabled={working} size="lg" className="w-full">
                {working ? 'Saving…' : 'Mark as shipped'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {order.status === 'SHIPPED' && (
        <Card variant="elevated" className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-seal/30 bg-seal-light text-seal">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">Shipped</h2>
              <p className="font-mono text-xs text-ink-light">
                {order.courier} · {order.trackingNumber}
              </p>
            </div>
          </div>
          <Button onClick={() => advance()} disabled={working} size="lg" className="w-full">
            {working ? 'Updating…' : 'Mark in transit'}
          </Button>
        </Card>
      )}

      {order.status === 'IN_TRANSIT' && (
        <Card variant="elevated" className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brass/30 bg-brass-light text-brass">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink">In transit</h2>
              <p className="font-mono text-xs text-ink-light">
                {order.courier} · {order.trackingNumber}
              </p>
            </div>
          </div>
          <Button onClick={() => advance()} disabled={working} size="lg" className="w-full">
            {working ? 'Updating…' : 'Mark delivered'}
          </Button>
        </Card>
      )}

      {order.status === 'DELIVERED' && (
        <Card variant="elevated" className="p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink mb-2">Marked as delivered</h2>
          <p className="text-sm text-ink-light leading-relaxed">
            Waiting for the buyer to confirm receipt. Once they confirm, <span className="font-mono text-seal">{fmtUsdc}</span> is released to your Solana wallet automatically.
          </p>
        </Card>
      )}

      {order.status === 'CONFIRMED' && (
        <div className="text-center py-6">
          <div className="flex justify-center mb-6">
            <Seal label="Confirmed" sublabel={order.productName} tone="seal" size={172} />
          </div>
          <Card variant="elevated" className="max-w-md mx-auto p-8 text-center">
            <CardHeader>
              <CardTitle className="text-xl">Delivery confirmed</CardTitle>
            </CardHeader>
            <CardContent className="pb-0">
              <p className="text-sm text-ink-light leading-relaxed">
                Buyer confirmed delivery. <span className="font-mono text-seal">{fmtUsdc}</span> has been released to your Solana wallet.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {['DISPUTED', 'RESOLVED_RELEASE', 'RESOLVED_REFUND'].includes(order.status) && (
        <Card variant="elevated" className="p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink mb-2">Dispute details</h2>
          <p className="text-sm text-ink-light mb-5">{statusLabel(order.status as OrderStatus)}</p>
          <Link
            href={`/dispute/${order.code}?role=seller`}
            className="group inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-white transition-all"
          >
            <span>View dispute details</span>
            <ArrowDiagonal className="w-4 h-4" />
          </Link>
        </Card>
      )}

      {['FUNDS_LOCKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(order.status) && (
        <div className="pt-4 border-t border-white/[0.08]">
          <Link
            href={`/dispute/${order.code}?role=seller`}
            className="inline-flex items-center gap-2 text-sm text-rust hover:text-red-300 transition-colors"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Something wrong with this order? Open a dispute</span>
          </Link>
        </div>
      )}
    </motion.div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2 text-ink">{label}</label>
      <Input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-12"
      />
    </div>
  );
}
