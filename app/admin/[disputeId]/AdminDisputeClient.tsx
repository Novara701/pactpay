'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Seal } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';

type Evidence = {
  id: string;
  type: string;
  submittedBy: string;
  content: string;
  createdAt: string;
};

type DisputeDetail = {
  id: string;
  openedBy: string;
  reason: string | null;
  resolution: string | null;
  evidence: Evidence[];
  order: {
    code: string;
    productName: string;
    productDescription: string;
    amountNgn: number;
    amountUsdc: number;
    sellerWallet: string;
    status: string;
  };
};

export function AdminDisputeClient({ disputeId }: { disputeId: string }) {
  const [secret, setSecret] = useState<string | null>(null);
  const [dispute, setDispute] = useState<DisputeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('pactpay_admin_secret');

    if (!stored) {
      setError('Admin session expired. Go back and re-enter the admin secret.');
      return;
    }

    setSecret(stored);

    fetch(`/api/admin/disputes/${disputeId}`, {
      headers: {
        'x-admin-secret': stored,
      },
    })
      .then(async (res) => {
        const json = await res.json();

        if (!res.ok) {
          setError(json.error || 'Couldn’t load this dispute.');
          return;
        }

        setDispute(json.dispute);
      })
      .catch(() => {
        setError('Couldn’t reach the server.');
      });
  }, [disputeId]);

  async function resolve(decision: 'RELEASE' | 'REFUND') {
    if (!secret) return;

    setResolving(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/admin/disputes/${disputeId}/resolve`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-secret': secret,
          },
          body: JSON.stringify({ decision }),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || 'Couldn’t resolve this dispute.');
        return;
      }

      setDispute((d) =>
        d
          ? {
              ...d,
              resolution: decision,
            }
          : d
      );
    } catch {
      setError('Couldn’t reach the server.');
    } finally {
      setResolving(false);
    }
  }

  if (error && !dispute) {
    return (
      <main className="mx-auto max-w-lg px-6 py-20 text-center">
        <div className="rounded-lg border border-rustLight bg-rustLight/50 p-6 inline-block">
          <p className="text-rust text-sm">{error}</p>
        </div>
      </main>
    );
  }

  if (!dispute) {
    return (
      <main className="mx-auto max-w-lg px-6 py-20 text-center">
        <p className="text-ink-light">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <div className="flex items-baseline justify-between mb-10">
        <Link
          href="/admin"
          className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline"
        >
          ← All disputes
        </Link>
      </div>

      <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-1">
        {dispute.order.productName}
      </h1>

      <p className="font-mono text-sm text-ink-light mb-10">
        ₦{dispute.order.amountNgn.toLocaleString()} • {dispute.order.code}
      </p>

      <Card className="mb-8">
        <CardHeader className="pb-6">
          <CardTitle className="text-sm">Dispute details</CardTitle>
        </CardHeader>
        <CardContent className="pb-0 space-y-4">
          <div className="flex items-start gap-3">
            <Badge variant="secondary" className="text-[10px]">
              Opened by {dispute.openedBy}
            </Badge>
          </div>
          {dispute.reason && (
            <p className="leading-relaxed text-ink-light">
              "{dispute.reason}"
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="mb-0">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">Order summary</CardTitle>
          </CardHeader>
          <CardContent className="pb-0 space-y-3">
            <Row label="Product" value={dispute.order.productDescription || '—'} />
            <Row label="Amount" value={`₦${dispute.order.amountNgn.toLocaleString()}`} highlight />
            <Row label="Locked as USDC" value={dispute.order.amountUsdc.toFixed(2)} mono />
            <Row label="Seller wallet" value={dispute.order.sellerWallet} mono />
            <Row label="Order status" value={dispute.order.status} />
          </CardContent>
        </Card>

        <Card className="mb-0">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">Evidence ({dispute.evidence.length})</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            {dispute.evidence.length === 0 ? (
              <p className="text-ink-light text-sm">No evidence submitted yet.</p>
            ) : (
              <ul className="space-y-4">
                {dispute.evidence.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-rule bg-vault p-4"
                  >
                    <p className="text-xs font-mono text-ink-light mb-2 uppercase tracking-wide">
                      {item.type.replace('_', ' ')} • from {item.submittedBy} •{' '}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>

                    {item.type === 'photo' ||
                    item.type === 'chat_screenshot' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.content}
                        alt={item.type}
                        className="max-h-64 rounded-lg border border-rule"
                      />
                    ) : (
                      <p className="text-sm whitespace-pre-wrap text-ink-light">
                        {item.content}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {error && (
        <p className="text-rust text-sm mb-6">{error}</p>
      )}

      {dispute.resolution ? (
        <div className="text-center py-8">
          <div className="flex justify-center mb-6">
            <Seal
              label={
                dispute.resolution === 'RELEASE'
                  ? 'Released'
                  : 'Refunded'
              }
              tone={
                dispute.resolution === 'RELEASE'
                  ? 'seal'
                  : 'rust'
              }
              size={160}
            />
          </div>

          <p className="text-ink-light">
            Resolution recorded.
          </p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => resolve('RELEASE')}
            disabled={resolving}
            className="flex-1 bg-seal text-vault px-6 py-4 font-medium rounded-xl hover:bg-seal-dark transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50 text-lg"
          >
            Release funds to seller
          </button>

          <button
            onClick={() => resolve('REFUND')}
            disabled={resolving}
            className="flex-1 border border-rust text-rust px-6 py-4 font-medium rounded-xl hover:bg-rustLight transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50 text-lg"
          >
            Refund buyer
          </button>
        </div>
      )}
    </main>
  );
}

function Row({ label, value, mono, highlight }: {
  label: string; value: string; mono?: boolean; highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between py-3 border-b border-rule/60 last:border-b-0">
      <dt className="text-ink-light text-sm">{label}</dt>
      <dd className={`text-right ${mono ? 'font-mono text-sm' : ''} ${highlight ? 'font-semibold text-lg text-ink' : 'text-sm text-ink-light'}`}>
        {value}
      </dd>
    </div>
  );
}
