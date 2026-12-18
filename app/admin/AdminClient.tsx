'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Input } from '@/components/ui';
import { ArrowDiagonal } from '@/components/MotionPrimitives';

type DisputeRow = {
  id: string;
  openedBy: string;
  reason: string | null;
  createdAt: string;
  order: {
    code: string;
    productName: string;
    amountNgn: number;
    amountUsdc: number;
  };
};

export function AdminClient() {
  const [secret, setSecret] = useState('');
  const [authed, setAuthed] = useState(false);
  const [disputes, setDisputes] = useState<DisputeRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('pactpay_admin_secret');
    if (stored) {
      setSecret(stored);
      load(stored);
    }
  }, []);

  async function load(s: string) {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/disputes', {
        headers: { 'x-admin-secret': s },
      });

      if (res.status === 401) {
        setAuthed(false);
        setError('Incorrect admin secret.');
        return;
      }

      const json = await res.json();
      setDisputes(json.disputes);
      setAuthed(true);
      sessionStorage.setItem('pactpay_admin_secret', s);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!authed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto py-8"
      >
        <Card variant="elevated" className="p-8 sm:p-10">
          <CardHeader className="pb-6">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-brass/30 bg-brass-light text-brass">
              <Lock className="w-5 h-5" />
            </div>
            <CardTitle className="text-2xl">Admin access</CardTitle>
            <p className="text-sm text-ink-light mt-1">
              Enter the admin secret to inspect open escrow disputes.
            </p>
          </CardHeader>
          <CardContent className="pb-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                load(secret);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-2 text-ink" htmlFor="admin-secret">
                  Admin secret
                </label>
                <Input
                  id="admin-secret"
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="••••••••••••"
                  className="font-mono text-sm h-12"
                />
              </div>
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              <Button type="submit" disabled={loading} size="lg" className="w-full">
                {loading ? 'Checking…' : 'Enter console'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  if (disputes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto py-8 text-center"
      >
        <Card variant="elevated" className="p-8 sm:p-10">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-seal/30 bg-seal-light text-seal">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <CardHeader>
            <CardTitle className="text-xl">No open disputes</CardTitle>
            <p className="text-sm text-ink-light mt-2">
              All clear — no escrow orders currently require arbitration.
            </p>
          </CardHeader>
          <CardContent className="pb-0">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-ink hover:bg-white/[0.08] transition-colors"
            >
              ← Back to PactPay
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-ink-light">
          {disputes.length} open dispute{disputes.length !== 1 ? 's' : ''} needing review
        </p>
      </div>

      <div className="border-t border-white/[0.08]">
        {disputes.map((d) => (
          <Link
            key={d.id}
            href={`/admin/${d.id}`}
            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] py-6 px-3 hover:bg-white/[0.025] transition-colors"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2.5">
                <Badge variant="warning">{d.order.code}</Badge>
                <span className="font-mono text-xs text-ink-muted">
                  opened by {d.openedBy} · {new Date(d.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-lg font-semibold text-ink group-hover:text-brass transition-colors">
                {d.order.productName}
              </p>
              {d.reason && (
                <p className="text-sm text-ink-light line-clamp-1">
                  “{d.reason}”
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-left sm:text-right">
                <p className="font-mono text-sm font-semibold text-ink">
                  ₦{d.order.amountNgn.toLocaleString()}
                </p>
                <p className="font-mono text-xs text-seal">
                  {d.order.amountUsdc.toFixed(2)} USDC
                </p>
              </div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-ink-light group-hover:border-brass group-hover:bg-brass group-hover:text-white transition-all">
                <ArrowDiagonal className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
}
