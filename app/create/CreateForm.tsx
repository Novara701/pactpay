'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Copy,
  Check,
  Share2,
  ShieldCheck,
  Wallet,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  Button,
  Badge,
  Input,
  Textarea,
  Seal,
} from '@/components/ui';
import { ArrowDiagonal } from '@/components/MotionPrimitives';
import { saveRecentDeal } from '@/components/InteractiveTools';

type Result = { code: string; productName: string; amountNgn: number } | null;

export function CreateForm() {
  const searchParams = useSearchParams();
  const initialAmount = searchParams.get('amount') ?? '';

  const [amountNgn, setAmountNgn] = useState(initialAmount);
  const [usdcPreview, setUsdcPreview] = useState<string | null>(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [copied, setCopied] = useState(false);

  const fetchPreview = useCallback(async (ngn: number) => {
    if (!ngn || ngn <= 0) {
      setUsdcPreview(null);
      return;
    }
    setRateLoading(true);
    try {
      const res = await fetch('/api/exchange-rate');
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
    if (!parsed) {
      setUsdcPreview(null);
      return;
    }
    const t = setTimeout(() => fetchPreview(parsed), 400);
    return () => clearTimeout(t);
  }, [amountNgn, fetchPreview]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const form = e.currentTarget;
    const data = new FormData(form);

    const productName = String(data.get('productName') || '');
    const parsedNgn = parseFloat(String(data.get('amountNgn') || '0'));

    const payload = {
      productName,
      productDescription: String(data.get('productDescription') || ''),
      amountNgn: parsedNgn,
      estimatedDeliveryDays: parseInt(
        String(data.get('estimatedDeliveryDays') || '0'),
        10
      ),
      buyerName: String(data.get('buyerName') || ''),
      sellerWallet: String(data.get('sellerWallet') || ''),
    };

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Something went wrong.');
        return;
      }
      saveRecentDeal({
        code: json.code,
        productName,
        amountNgn: parsedNgn,
        role: 'seller',
        savedAt: Date.now(),
      });
      setResult({ code: json.code, productName, amountNgn: parsedNgn });
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    const payLink = `${base}/pay/${result.code}`;
    const manageLink = `/order/${result.code}/manage`;
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
      `Here is the secure PactPay escrow link for ${result.productName} (₦${result.amountNgn.toLocaleString()}): ${payLink}`
    )}`;

    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <Card variant="elevated" className="p-7 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 mb-6 border-b border-white/[0.08]">
            <Seal label="Initialized" sublabel={result.code} tone="seal" size={136} />
            <div className="text-center sm:text-left space-y-2">
              <Badge variant="success">Escrow initialized on Solana</Badge>
              <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
                Payment link ready
              </h2>
              <p className="text-sm text-ink-light leading-relaxed">
                Send this checkout link to your buyer. Once they pay in Naira via Paystack, USDC is locked in escrow until they confirm delivery.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-2">
                Buyer Checkout Link
              </span>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#08090C] px-4 py-3.5 font-mono text-xs sm:text-sm text-ink break-all">
                <span>{payLink}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(payLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs text-ink hover:border-brass transition-colors"
                  aria-label="Copy payment link"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-seal" />
                      <span className="text-seal">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href={manageLink}
                className="group flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-5 py-3.5 text-sm font-medium text-white shadow-ember hover:brightness-110 transition-all"
              >
                <span>Open seller management</span>
                <ArrowDiagonal className="w-4 h-4" />
              </Link>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-ink hover:bg-white/[0.08] transition-colors"
              >
                <Share2 className="w-4 h-4 text-seal" />
                <span>Share via WhatsApp</span>
              </a>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <Card variant="elevated" className="p-6 sm:p-10">
        <CardHeader className="pb-6 mb-6 border-b border-white/[0.08]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <Badge variant="warning">
              <Sparkles className="w-3 h-3" />
              Solana Vault Setup
            </Badge>
            <span className="font-mono text-[11px] text-ink-muted">
              Step 1 of 1
            </span>
          </div>
          <CardTitle className="text-2xl">Order details</CardTitle>
          <CardDescription>
            Buyers see these exact terms before paying into escrow.
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-0">
          <form onSubmit={handleSubmit} className="space-y-6">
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
              <label
                className="block text-sm font-medium mb-2 text-ink"
                htmlFor="amountNgn"
              >
                Price (₦ Naira)
                <span className="ml-1 text-brass text-xs font-normal">*</span>
              </label>
              <Input
                id="amountNgn"
                name="amountNgn"
                type="number"
                required
                min="1"
                step="1"
                value={amountNgn}
                onChange={(e) => setAmountNgn(e.target.value)}
                placeholder="150000"
                className="font-mono text-base h-12"
              />
              <div className="mt-2.5 min-h-[1.5rem]">
                {rateLoading && (
                  <p className="font-mono text-xs text-ink-light">
                    Fetching live NGN/USDC rate…
                  </p>
                )}
                {!rateLoading && usdcPreview && (
                  <p className="inline-flex items-center gap-2 rounded-lg border border-seal/25 bg-seal-light px-3 py-1.5 font-mono text-xs text-emerald-300">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    ≈ {usdcPreview} USDC locked in escrow at today’s rate
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field
                label="Estimated delivery (days)"
                name="estimatedDeliveryDays"
                type="number"
                min="1"
                required
                placeholder="3"
              />

              <Field
                label="Buyer name"
                name="buyerName"
                placeholder="Optional — helps buyer recognize link"
              />
            </div>

            <div>
              <label
                className="flex items-center gap-2 text-sm font-medium mb-2 text-ink"
                htmlFor="sellerWallet"
              >
                <Wallet className="w-4 h-4 text-brass" />
                <span>Your Solana wallet address</span>
                <span className="text-brass text-xs font-normal">*</span>
              </label>
              <Input
                id="sellerWallet"
                name="sellerWallet"
                type="text"
                required
                placeholder="USDC will be released here on delivery"
                className="font-mono text-xs sm:text-sm h-12"
              />
              <p className="text-xs text-ink-light mt-2 leading-relaxed">
                Open Phantom → copy your Solana public address. USDC releases here automatically when the buyer confirms delivery.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                disabled={submitting}
                size="lg"
                className="w-full"
              >
                {submitting
                  ? 'Creating escrow on Solana…'
                  : 'Generate secure payment link'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function Field({
  label,
  name,
  type = 'text',
  required,
  placeholder,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  min?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2 text-ink" htmlFor={name}>
        {label}
        {required ? (
          <span className="ml-1 text-brass text-xs font-normal">*</span>
        ) : (
          <span className="ml-1.5 text-ink-muted text-xs font-normal">
            (optional)
          </span>
        )}
      </label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        min={min}
        className="h-12"
      />
    </div>
  );
}

function FieldArea({
  label,
  name,
  placeholder,
}: {
  label: string;
  name: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2 text-ink" htmlFor={name}>
        {label}{' '}
        <span className="ml-1 text-ink-muted text-xs font-normal">
          (optional)
        </span>
      </label>
      <Textarea id={name} name={name} rows={3} placeholder={placeholder} />
    </div>
  );
}
