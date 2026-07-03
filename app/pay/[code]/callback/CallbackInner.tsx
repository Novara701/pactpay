'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Seal } from '@/components/Seal';

type State = 'verifying' | 'success' | 'error';

export function CallbackInner() {
  const params       = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const reference    = searchParams.get('reference') || searchParams.get('trxref') || '';

  const [state, setState]   = useState<State>('verifying');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (!reference) {
      setErrMsg('No payment reference found. The payment may not have completed.');
      setState('error');
      return;
    }

    fetch(`/api/requests/${params.code}/pay-verify`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ reference }),
    })
      .then(async res => {
        const json = await res.json();
        if (!res.ok) {
          setErrMsg(json.error || 'Payment verification failed.');
          setState('error');
        } else {
          setState('success');
        }
      })
      .catch(() => {
        setErrMsg('Could not reach the server. Please check your order status.');
        setState('error');
      });
  }, [params.code, reference]);

  if (state === 'verifying') {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-display text-2xl mb-2">Verifying your payment…</h1>
        <p className="text-ink-light">
          Confirming with Paystack and locking funds on Solana. This takes a few seconds.
        </p>
      </main>
    );
  }

  if (state === 'error') {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <div className="flex justify-center mb-6">
          <Seal label="Check Status" tone="brass" size={150} />
        </div>
        <h1 className="font-display text-2xl mb-3">Something needs attention</h1>
        <p className="text-ink-light mb-4">{errMsg}</p>
        <p className="text-sm text-ink-light mb-8">
          If your payment was charged, funds are still secured — our webhook
          catches any missed callbacks automatically.
        </p>
        <a
          href={`/order/${params.code}`}
          className="inline-flex items-center justify-center bg-ink text-paper px-6 py-3 font-medium hover:bg-ink/90 transition-colors"
        >
          Check order status →
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-24 text-center">
      <div className="flex justify-center mb-6">
        <Seal label="Funds Secured" tone="seal" size={170} />
      </div>
      <h1 className="font-display text-3xl mb-3">Payment received</h1>
      <p className="text-ink-light mb-8">
        Your Naira payment has been confirmed and the equivalent USDC is now
        locked in the escrow smart contract. The seller has been notified.
      </p>
      <a
        href={`/order/${params.code}`}
        className="inline-flex items-center justify-center bg-ink text-paper px-6 py-3 font-medium hover:bg-ink/90 transition-colors"
      >
        Track your order →
      </a>
    </main>
  );
}
