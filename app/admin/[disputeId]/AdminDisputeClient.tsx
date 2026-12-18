'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { Seal, Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@/components/ui';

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
      <div className="max-w-lg mx-auto py-16 text-center">
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-5 py-4 text-rust text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!dispute) {
    return (
      <div className="py-20 text-center font-mono text-sm text-ink-light">
        Loading dispute record…
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <Badge variant="warning">#{dispute.order.code}</Badge>
          <Badge variant="secondary">Opened by {dispute.openedBy}</Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink mb-2">
          {dispute.order.productName}
        </h1>
        <p className="font-mono text-sm text-ink-light">
          ₦{dispute.order.amountNgn.toLocaleString()} ·{' '}
          <span className="text-seal">{dispute.order.amountUsdc.toFixed(2)} USDC</span>
        </p>
      </div>

      {dispute.reason && (
        <Card className="p-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-mono uppercase tracking-widest text-ink-muted">
              Dispute Reason
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <p className="text-ink leading-relaxed">“{dispute.reason}”</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated" className="p-6 sm:p-7">
          <CardHeader className="pb-4 border-b border-white/[0.08]">
            <CardTitle className="text-sm font-mono uppercase tracking-widest text-ink-light">
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-0 pt-2">
            <Row label="Description" value={dispute.order.productDescription || '—'} />
            <Row label="Amount" value={`₦${dispute.order.amountNgn.toLocaleString()}`} highlight />
            <Row label="Locked USDC" value={`${dispute.order.amountUsdc.toFixed(2)} USDC`} mono />
            <Row label="Seller wallet" value={dispute.order.sellerWallet} mono />
            <Row label="Status" value={dispute.order.status} />
          </CardContent>
        </Card>

        <Card variant="elevated" className="p-6 sm:p-7">
          <CardHeader className="pb-4 border-b border-white/[0.08]">
            <CardTitle className="text-sm font-mono uppercase tracking-widest text-ink-light">
              Evidence ({dispute.evidence.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-0 pt-4">
            {dispute.evidence.length === 0 ? (
              <p className="text-ink-muted text-sm">No evidence submitted yet.</p>
            ) : (
              <ul className="space-y-4">
                {dispute.evidence.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-white/[0.08] bg-[#090B10] p-4"
                  >
                    <p className="text-[11px] font-mono text-ink-muted mb-2 uppercase tracking-wide">
                      {item.type.replace('_', ' ')} · from {item.submittedBy} ·{' '}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>

                    {item.type === 'photo' || item.type === 'chat_screenshot' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.content}
                        alt={item.type}
                        className="max-h-64 rounded-lg border border-white/10"
                      />
                    ) : (
                      <p className="text-sm whitespace-pre-wrap text-ink leading-relaxed">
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
        <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {dispute.resolution ? (
        <div className="text-center py-6">
          <div className="flex justify-center mb-4">
            <Seal
              label={dispute.resolution === 'RELEASE' ? 'Released' : 'Refunded'}
              tone={dispute.resolution === 'RELEASE' ? 'seal' : 'rust'}
              size={168}
            />
          </div>
          <p className="text-sm text-ink-light font-mono">Resolution recorded.</p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => resolve('RELEASE')}
            disabled={resolving}
            variant="success"
            size="lg"
            className="flex-1"
          >
            Release funds to seller
          </Button>

          <Button
            onClick={() => resolve('REFUND')}
            disabled={resolving}
            variant="danger"
            size="lg"
            className="flex-1"
          >
            Refund buyer
          </Button>
        </div>
      )}
    </motion.div>
  );
}

function Row({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 border-b border-white/[0.06] last:border-b-0">
      <dt className="text-ink-light text-sm shrink-0">{label}</dt>
      <dd
        className={`text-right break-all ${mono ? 'font-mono text-xs sm:text-sm' : ''} ${
          highlight ? 'font-semibold text-lg text-ink' : 'text-sm text-ink-light'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
