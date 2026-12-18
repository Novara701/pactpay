'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Calculator,
  ExternalLink,
  RefreshCw,
  Clock,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { Badge, Button, Input } from './ui';
import { ArrowDiagonal } from './MotionPrimitives';
import { statusLabel, type OrderStatus } from '@/lib/status';

export type RecentDeal = {
  code: string;
  productName: string;
  amountNgn?: number;
  role?: 'seller' | 'buyer';
  savedAt: number;
};

export function saveRecentDeal(deal: RecentDeal) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem('pactpay_recent_deals');
    const list: RecentDeal[] = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((d) => d.code !== deal.code);
    const next = [deal, ...filtered].slice(0, 5);
    localStorage.setItem('pactpay_recent_deals', JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function extractCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/\/(?:pay|order|dispute)\/([A-Za-z0-9]+)/);
  if (match) return match[1];
  if (/^[A-Za-z0-9]{4,16}$/.test(trimmed)) return trimmed;
  return null;
}

type LookedUpOrder = {
  code: string;
  productName: string;
  amountNgn: number;
  amountUsdc: number;
  status: OrderStatus;
  estimatedDeliveryDays: number;
};

export function OpenLinkForm() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<LookedUpOrder | null>(null);
  const [recent, setRecent] = useState<RecentDeal[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('pactpay_recent_deals');
      if (raw) setRecent(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const code = extractCode(value);
    if (!code) {
      setPreview(null);
      setError('Paste a full PactPay link, or just the order code (e.g. 8Ghk29Lm).');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(code)}`);
      const json = await res.json();
      if (!res.ok || !json.order) {
        setPreview(null);
        setError(`No payment request found for code "${code}". Check the code and try again.`);
        return;
      }
      const order = json.order as LookedUpOrder;
      setPreview(order);
      saveRecentDeal({
        code: order.code,
        productName: order.productName,
        amountNgn: order.amountNgn,
        savedAt: Date.now(),
      });
      setRecent((prev) => {
        const filtered = prev.filter((d) => d.code !== order.code);
        return [
          {
            code: order.code,
            productName: order.productName,
            amountNgn: order.amountNgn,
            savedAt: Date.now(),
          },
          ...filtered,
        ].slice(0, 5);
      });
    } catch {
      // Fallback: navigate directly if fetch fails offline
      router.push(`/pay/${code}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="pactpay.app/pay/8Ghk29Lm or code"
            className="pl-10 font-mono text-sm h-12"
            aria-label="Payment link or order code"
          />
        </div>
        <Button type="submit" disabled={loading} className="h-12 px-6 whitespace-nowrap">
          {loading ? 'Checking…' : 'Open order'}
        </Button>
      </form>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            key="lookup-error"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-start gap-2.5 rounded-xl border border-rust/35 bg-rustLight px-4 py-3 text-sm text-rust"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}

        {preview && (
          <motion.div
            key={preview.code}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl border border-white/15 bg-[#090B10] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mb-1">
                  Order · {preview.code}
                </p>
                <h4 className="text-lg font-semibold text-ink">
                  {preview.productName}
                </h4>
              </div>
              <Badge
                variant={
                  preview.status === 'CONFIRMED' || preview.status === 'FUNDS_LOCKED'
                    ? 'success'
                    : preview.status === 'DISPUTED'
                    ? 'destructive'
                    : 'warning'
                }
              >
                {statusLabel(preview.status)}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs">
              <div>
                <span className="block text-ink-muted mb-0.5">Naira Amount</span>
                <span className="font-mono text-sm text-ink font-medium">
                  ₦{preview.amountNgn.toLocaleString('en-NG', { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div>
                <span className="block text-ink-muted mb-0.5">Escrow Value</span>
                <span className="font-mono text-sm text-seal font-medium">
                  {preview.amountUsdc.toFixed(2)} USDC
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {preview.status === 'CREATED' ? (
                <Link
                  href={`/pay/${preview.code}`}
                  className="group flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-4 py-2.5 text-sm font-medium text-white shadow-ember"
                >
                  <span>Go to Checkout</span>
                  <ArrowDiagonal className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href={`/order/${preview.code}`}
                  className="group flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-paper"
                >
                  <span>Track Order</span>
                  <ArrowDiagonal className="w-4 h-4" />
                </Link>
              )}
              <Link
                href={`/order/${preview.code}/manage`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-ink hover:bg-white/[0.08] transition-colors"
              >
                <span>Seller Console</span>
                <ExternalLink className="w-3.5 h-3.5 text-ink-light" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {recent.length > 0 && (
        <div className="pt-2 border-t border-white/[0.07]">
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-ink-muted mb-2.5">
            <Clock className="w-3 h-3" />
            <span>Recent links on this device</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((item) => (
              <Link
                key={item.code}
                href={item.role === 'seller' ? `/order/${item.code}/manage` : `/order/${item.code}`}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-ink-light hover:border-brass/40 hover:text-ink transition-colors"
              >
                <span className="font-mono text-brass">{item.code}</span>
                <span className="truncate max-w-[130px]">{item.productName}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const PRESETS = [50000, 150000, 500000, 1200000];

export function InteractiveTools() {
  const [ngnInput, setNgnInput] = useState('150000');
  const [rate, setRate] = useState<number | null>(null);
  const [rateSource, setRateSource] = useState<string>('');
  const [loadingRate, setLoadingRate] = useState(true);

  async function loadRate() {
    setLoadingRate(true);
    try {
      const res = await fetch('/api/exchange-rate');
      const json = await res.json();
      if (json.ngnPerUsdc) {
        setRate(json.ngnPerUsdc);
        setRateSource(json.source || 'Live market');
      }
    } catch {
      // leave previous rate if unreachable
    } finally {
      setLoadingRate(false);
    }
  }

  useEffect(() => {
    loadRate();
  }, []);

  const parsedNgn = parseFloat(ngnInput) || 0;
  const usdcAmount = rate && parsedNgn > 0 ? parsedNgn / rate : null;

  return (
    <section id="lookup" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Open Payment Link / Live Order Lookup */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 rounded-3xl border border-white/12 bg-[#0D0F15] p-7 sm:p-10 shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass">
                  Have a payment link?
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] text-ink-light">
                  <ShieldCheck className="w-3 h-3 text-seal" />
                  Live Lookup
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink mb-2">
                Open or track a{' '}
                <em className="font-display italic font-normal text-brass">
                  secure deal.
                </em>
              </h2>
              <p className="text-sm text-ink-light mb-7 max-w-lg leading-relaxed">
                Paste a PactPay link or order code from WhatsApp or Instagram to inspect live status, complete Paystack checkout, or jump to your seller console.
              </p>
              <OpenLinkForm />
            </div>
          </motion.div>

          {/* Right: Live NGN -> USDC Escrow Estimator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-5 rounded-3xl border border-white/12 bg-gradient-to-b from-[#121620] to-[#0B0D12] p-7 sm:p-10 shadow-card flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-seal">
                  <Calculator className="w-3.5 h-3.5" />
                  Escrow Estimator
                </span>
                <button
                  type="button"
                  onClick={loadRate}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-light hover:text-ink transition-colors"
                  title="Refresh live rate"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingRate ? 'animate-spin' : ''}`} />
                  {rate ? `₦${rate.toLocaleString('en-NG', { maximumFractionDigits: 0 })}/USDC` : 'Rate'}
                </button>
              </div>

              <div>
                <label htmlFor="calc-ngn" className="block text-xs font-mono uppercase tracking-wider text-ink-light mb-2">
                  Deal amount (NGN)
                </label>
                <Input
                  id="calc-ngn"
                  type="number"
                  min="1"
                  value={ngnInput}
                  onChange={(e) => setNgnInput(e.target.value)}
                  className="font-mono text-base h-12"
                  placeholder="150000"
                />
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNgnInput(String(preset))}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                        Number(ngnInput) === preset
                          ? 'border-brass bg-brass/15 text-brass'
                          : 'border-white/10 bg-white/[0.03] text-ink-light hover:text-ink'
                      }`}
                    >
                      ₦{preset >= 1000000 ? `${(preset / 1000000).toFixed(1)}M` : `${preset / 1000}k`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-seal/25 bg-seal/[0.06] p-4">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-emerald-300/80 mb-1">
                  Locked in Solana Vault
                </span>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl sm:text-3xl font-semibold text-ink tabular-nums">
                    {loadingRate
                      ? '—'
                      : usdcAmount !== null
                      ? `${usdcAmount.toFixed(2)} USDC`
                      : 'Unavailable'}
                  </span>
                  {rateSource && (
                    <span className="font-mono text-[10px] text-ink-light">
                      {rateSource}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Link
              href={parsedNgn > 0 ? `/create?amount=${Math.round(parsedNgn)}` : '/create'}
              className="group mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3.5 text-sm font-medium text-paper hover:bg-white transition-all active:scale-[0.98]"
            >
              <span>
                {parsedNgn > 0
                  ? `Create request for ₦${parsedNgn.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`
                  : 'Create payment request'}
              </span>
              <ArrowDiagonal className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
