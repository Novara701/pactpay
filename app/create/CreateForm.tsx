'use client';

import { useState, useEffect, useCallback } from 'react';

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
      <div className="space-y-5">
        <div className="border border-seal/40 bg-seal/5 p-6">
          <p className="font-mono text-xs tracking-[0.2em] text-seal uppercase mb-1">
            Escrow created on Solana ✓
          </p>
          <p className="text-sm text-ink-light mb-3">Send this link to your buyer:</p>
          <p className="font-mono text-sm break-all bg-paper border border-rule px-4 py-3 mb-4">
            {payLink}
          </p>
          <button
            onClick={() => { navigator.clipboard.writeText(payLink); setCopied(true); setTimeout(() => setCopied(false), 1800); }}
            className="border border-ink px-5 py-2.5 font-medium hover:bg-ink hover:text-paper transition-colors"
          >
            {copied ? 'Copied ✓' : 'Copy payment link'}
          </button>
        </div>

        <div className="border border-rule p-5">
          <p className="text-sm font-medium mb-1">Your seller link — keep this private</p>
          <p className="font-mono text-xs break-all text-ink-light mb-3">{manageLink}</p>
          <a href={manageLink} className="text-sm underline underline-offset-4 hover:text-seal">
            Open order management →
          </a>
        </div>

        <p className="text-sm text-ink-light leading-relaxed">
          Once the buyer pays in Naira through the link, the equivalent USDC
          is automatically locked in the on-chain escrow vault. You will
          receive USDC to your Solana wallet when the buyer confirms delivery.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Field label="Product name" name="productName" required placeholder="iPhone 14 Pro, 256GB" />
      <FieldArea label="Product description" name="productDescription" placeholder="Pristine condition, original box, charger included." />

      {/* NGN price field with live USDC preview */}
      <div>
        <label className="block text-sm font-medium mb-1.5" htmlFor="amountNgn">
          Price (₦ Naira) <span className="text-red-500">*</span>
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
          placeholder="150000"
          className="w-full border border-rule bg-transparent px-3 py-2.5 placeholder:text-ink-light/50"
        />
        {/* Live USDC equivalent */}
        <div className="mt-1.5 min-h-[1.25rem]">
          {rateLoading && (
            <p className="text-xs text-ink-light">Fetching live rate…</p>
          )}
          {!rateLoading && usdcPreview && (
            <p className="text-xs text-seal font-mono">
              ≈ {usdcPreview} USDC at today's rate — this is what gets locked in escrow
            </p>
          )}
        </div>
      </div>

      <Field label="Estimated delivery (days)" name="estimatedDeliveryDays" type="number" min="1" required placeholder="3" />

      <div>
        <label className="block text-sm font-medium mb-1.5" htmlFor="sellerWallet">
          Your Solana wallet address <span className="text-red-500">*</span>
        </label>
        <input
          id="sellerWallet"
          name="sellerWallet"
          type="text"
          required
          placeholder="The USDC will be released here on delivery"
          className="w-full border border-rule bg-transparent px-3 py-2.5 font-mono text-sm placeholder:text-ink-light/50"
        />
        <p className="text-xs text-ink-light mt-1.5 leading-relaxed">
          Open Phantom → tap your wallet name at the top → copy the address. 
          This is where you receive USDC when the buyer confirms delivery.
        </p>
      </div>

      <Field label="Buyer name" name="buyerName" placeholder="So the buyer recognises the request (optional)" />

      {error && <p className="text-rust text-sm">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-ink text-paper px-6 py-3.5 font-medium hover:bg-ink/90 transition-colors disabled:opacity-50"
      >
        {submitting ? 'Creating escrow on Solana…' : 'Generate secure payment link'}
      </button>
    </form>
  );
}

function Field({ label, name, type = 'text', required, placeholder, min }: {
  label: string; name: string; type?: string;
  required?: boolean; placeholder?: string; min?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" htmlFor={name}>
        {label}
        {required
          ? <span className="text-red-500"> *</span>
          : <span className="text-ink-light font-normal"> (optional)</span>}
      </label>
      <input
        id={name} name={name} type={type}
        required={required} placeholder={placeholder} min={min}
        className="w-full border border-rule bg-transparent px-3 py-2.5 placeholder:text-ink-light/50"
      />
    </div>
  );
}

function FieldArea({ label, name, placeholder }: { label: string; name: string; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" htmlFor={name}>
        {label} <span className="text-ink-light font-normal">(optional)</span>
      </label>
      <textarea
        id={name} name={name} rows={3} placeholder={placeholder}
        className="w-full border border-rule bg-transparent px-3 py-2.5 placeholder:text-ink-light/50"
      />
    </div>
  );
}
