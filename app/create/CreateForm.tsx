'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, Button, Input, Textarea, Badge, Seal } from '@/components/ui';

type Result = { code: string } | null;

export function CreateForm() {
  const [amountNgn, setAmountNgn]       = useState('');
  const [usdcPreview, setUsdcPreview]   = useState<string | null>(null);
  const [rateLoading, setRateLoading]   = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const [error, setError]               = useState<string | null>(null);
  const [result, setResult]             = useState<Result>(null);
  const [copied, setCopied]             = useState(false);

  // Fetch live USDC preview whenever the NGN amount changes
  const fetchPreview = useCallback(async (ngn: number) => {
    if (!ngn || ngn <= 0) { setUsdcPreview(null); return; }
    setRateLoading(true);
    try {
      const res  = await fetch('/api/exchange-rate');
      const rate = await res.json();
      if (rate.ngnPerUsdc) {
        const usdc = ngn / rate.ngnPerUsdc;
        setUsdcPreview(usdc.toFixed(2));
      }
    } catch {
      setUsdcPreview(null);
    } finally {
      setRateLoading(false);
    }
  }, []);

  useEffect(() => {
    const parsed = parseFloat(amountNgn);
    if (!parsed) { setUsdcPreview(null); return; }
    // Debounce so we don't hit the API on every keystroke
    const t = setTimeout(() => fetchPreview(parsed), 500);
    return () => clearTimeout(t);
  }, [amountNgn, fetchPreview]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = e.currentTarget;
    const data = new FormData(form);

    const payload = {
      productName:           String(data.get('productName') || ''),
      productDescription:    String(data.get('productDescription') || ''),
      amountNgn:             parseFloat(String(data.get('amountNgn') || '0')),
      estimatedDeliveryDays: parseInt(String(data.get('estimatedDeliveryDays') || '0'), 10),
      buyerName:             String(data.get('buyerName') || ''),
      sellerWallet:          String(data.get('sellerWallet') || ''),
    };

    try {
      const res  = await fetch('/api/requests', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error || 'Something went wrong.'); return; }
      setResult({ code: json.code });
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const base       = typeof window !== 'undefined' ? window.location.origin : '';
    const payLink    = `${base}/pay/${result.code}`;
    const manageLink = `${base}/order/${result.code}/manage`;
    return (
      <div className="space-y-6">
        <Card className="elevated">
          <CardHeader className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="success" className="text-[10px]">
                Escrow created on Solana ✓
              </Badge>
            </div>
            <CardTitle className="text-xl">Request created</CardTitle>
            <CardDescription className="mb-0">Send this link to your buyer:</CardDescription>
          </CardHeader>
          <CardContent className="pb-0 space-y-4">
            <div className="flex items-center justify-between bg-paper/dim border border-rule rounded-xl px-4 py-3 font-mono text-sm text-ink break-all">
              {payLink}
              <button
                onClick={() => {
                  navigator.clipboard.writeText(payLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="ml-3 p-2 border border-rule rounded-lg text-ink-light hover:bg-paper/dim transition-colors"
                aria-label="Copy payment link"
              >
                {copied ? '✓' : '📋'}
              </button>
            </div>
            <p className="text-sm text-ink-light leading-relaxed">
              Once the buyer pays in Naira through Paystack, the equivalent
              USDC is automatically locked in the on-chain escrow vault. You
              will receive USDC to your Solana wallet when the buyer confirms
              delivery.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={manageLink}
                className="flex-1 flex items-center justify-center gap-2 bg-ink text-vault px-5 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98]"
              >
                Open order management →
              </Link>
              <Button variant="outline" size="sm">
                Share link
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className="elevated p-8 sm:p-12">
      <CardHeader className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Badge variant="warning" className="text-[10px]">
            New escrow request
          </Badge>
        </div>
        <CardTitle className="text-3xl leading-tight">Create a payment request</CardTitle>
        <CardDescription className="mt-3">
          Set the price, add a description, and your buyer will pay securely
          into escrow.
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-0 space-y-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <Field
            label="Product name"
            name="productName"
            required
            placeholder="iPhone 14 Pro, 256GB"
          />
          <FieldArea
            label="Product description"
            name="productDescription"
            placeholder="Pristine condition, original box, charger included."
          />

          {/* NGN price field with live USDC preview */}
          <div>
            <label className="block text-sm font-medium mb-2 text-ink" htmlFor="amountNgn">
              Price (₦ Naira)
              <span className="ml-1 text-rust text-xs font-normal">*</span>
            </label>
            <input
              id="amountNgn"
              name="amountNgn"
              type="number"
              required
              min="1"
              step="1"
              value={amountNgn}
              onChange={e => setAmountNgn(e.target.value)}
              placeholder="150,000"
              className="w-full h-11 rounded-lg border border-rule bg-vault px-4 py-2.5 text-sm placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass"
            />
            {/* Live USDC equivalent */}
            <div className="mt-2 min-h-[1.25rem]">
              {rateLoading && (
                <p className="text-xs text-ink-light">Fetching live rate…</p>
              )}
              {!rateLoading && usdcPreview && (
                <p className="text-xs font-mono text-seal-dark">
                  ≈ {usdcPreview} USDC at today’s rate — this is what gets locked in escrow
                </p>
              )}
            </div>
          </div>

          <Field
            label="Estimated delivery (days)"
            name="estimatedDeliveryDays"
            type="number"
            min="1"
            required
            placeholder="3"
          />

          <div>
            <label className="block text-sm font-medium mb-2 text-ink" htmlFor="sellerWallet">
              Your Solana wallet address
              <span className="ml-1 text-rust text-xs font-normal">*</span>
            </label>
            <input
              id="sellerWallet"
              name="sellerWallet"
              type="text"
              required
              placeholder="The USDC will be released here on delivery"
              className="w-full h-11 rounded-lg border border-rule bg-vault px-4 py-2.5 font-mono text-sm placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass"
            />
            <p className="text-xs text-ink-light mt-2 leading-relaxed">
              Open Phantom → tap your wallet name at the top → copy the address.
              This is where you receive USDC when the buyer confirms delivery.
            </p>
          </div>

          <Field
            label="Buyer name"
            name="buyerName"
            placeholder="So the buyer recognises the request (optional)"
          />

          {error && (
            <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm">
              {error}
            </div>
          )}

          <div className="pt-4">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full text-lg"
            >
              {submitting ? 'Creating escrow on Solana…' : 'Generate secure payment link'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ label, name, type = 'text', required, placeholder, min }: {
  label: string; name: string; type?: string;
  required?: boolean; placeholder?: string; min?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2 text-ink" htmlFor={name}>
        {label}
        {required
          ? <span className="ml-1 text-rust text-xs font-normal">*</span>
          : <span className="ml-1 text-ink-light text-xs font-normal">(optional)</span>}
      </label>
      <input
        id={name} name={name} type={type}
        required={required} placeholder={placeholder} min={min}
        className="w-full h-11 rounded-lg border border-rule bg-vault px-4 py-2.5 placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass"
      />
    </div>
  );
}

function FieldArea({ label, name, placeholder }: { label: string; name: string; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2 text-ink" htmlFor={name}>
        {label} <span className="ml-1 text-ink-light text-xs font-normal">(optional)</span>
      </label>
      <textarea
        id={name} name={name} rows={3} placeholder={placeholder}
        className="w-full rounded-lg border border-rule bg-vault px-4 py-2.5 placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass"
      />
    </div>
  );
}
