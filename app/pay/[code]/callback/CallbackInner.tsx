'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Seal } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';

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
        <Card className="mx-auto max-w-md elevated p-10 text-center">
          <CardHeader>
            <CardTitle className="text-xl">Verifying your payment…</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              Confirming with Paystack and locking funds on Solana. This takes a few seconds.
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (state === 'error') {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Card className="mx-auto max-w-md elevated p-10 text-center">
          <div className="flex justify-center mb-6">
            <Seal label="Check Status" tone="brass" size={160} />
          </div>
          <CardHeader>
            <CardTitle className="text-xl">Something needs attention</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-4">{errMsg}</p>
            <p className="text-sm text-ink-light mb-8">
              If your payment was charged, funds are still secured — our webhook
              catches any missed callbacks automatically.
            </p>
            <Link
              href={`/order/${params.code}`}
              className="inline-flex items-center justify-center gap-2 bg-ink text-vault px-6 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98]"
            >
              Check order status →
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-24 text-center">
      <Card className="mx-auto max-w-md elevated p-10 text-center">
        <div className="flex justify-center mb-6">
          <Seal label="Funds Secured" tone="seal" size={180} />
        </div>
        <CardHeader>
          <CardTitle className="text-2xl">Payment received</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-ink-light mb-6">
            Your Naira payment has been confirmed and the equivalent USDC is now
            locked in the escrow smart contract. The seller has been notified.
          </p>
          <Link
            href={`/order/${params.code}`}
            className="inline-flex items-center justify-center gap-2 bg-ink text-vault px-6 py-3 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98]"
          >
            Track your order →
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
