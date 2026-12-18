'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { Seal, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { ArrowDiagonal } from '@/components/MotionPrimitives';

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
      .then(async (res) => {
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
      <main className="mx-auto max-w-lg px-5 py-24 text-center">
        <Card variant="elevated" className="mx-auto max-w-md p-8 sm:p-10 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-seal/40 bg-seal/10">
            <ShieldCheck className="w-7 h-7 text-seal animate-pulse" />
          </div>
          <CardHeader>
            <CardTitle className="text-xl">Verifying your payment…</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-sm text-ink-light leading-relaxed">
              Confirming settlement with Paystack and locking USDC in the Solana escrow vault. This takes just a few seconds.
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (state === 'error') {
    return (
      <main className="mx-auto max-w-lg px-5 py-20 text-center">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card variant="elevated" className="mx-auto max-w-md p-8 sm:p-10 text-center">
            <div className="flex justify-center mb-6">
              <Seal label="Check Status" tone="brass" size={160} />
            </div>
            <CardHeader>
              <CardTitle className="text-xl">Something needs attention</CardTitle>
            </CardHeader>
            <CardContent className="pb-0">
              <p className="text-ink-light text-sm mb-3">{errMsg}</p>
              <p className="text-xs text-ink-muted mb-7 leading-relaxed">
                If your payment was charged, funds are still protected — our Paystack webhook catches missed callbacks automatically.
              </p>
              <Link
                href={`/order/${params.code}`}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3 text-sm font-medium text-paper hover:bg-white transition-all"
              >
                <span>Check order status</span>
                <ArrowDiagonal className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-20 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
        <Card variant="elevated" className="mx-auto max-w-md p-8 sm:p-10 text-center">
          <div className="flex justify-center mb-6">
            <Seal label="Funds Secured" tone="seal" size={184} />
          </div>
          <CardHeader>
            <CardTitle className="text-2xl">Payment received</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-sm text-ink-light mb-7 leading-relaxed">
              Your Naira payment is confirmed and the equivalent USDC is now locked inside the escrow smart contract. The seller has been notified to ship.
            </p>
            <Link
              href={`/order/${params.code}`}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-6 py-3.5 text-sm font-medium text-white shadow-ember hover:brightness-110 transition-all"
            >
              <span>Track your order</span>
              <ArrowDiagonal className="w-4 h-4" />
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}
