'use client';

import { useEffect, useState } from 'react';
import { Seal } from '@/components/Seal';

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
      setError('Couldn’t reach the server. Check your connection and try again.');
    } finally {
      setResolving(false);
    }
  }

  if (error && !dispute) {
    return <p className="text-rust mt-8">{error}</p>;
  }

  if (!dispute) {
    return <p className="text-ink-light mt-8">Loading…</p>;
  }

  return (
    <div className="mt-6">
      <h1 className="font-display text-3xl mb-1">
        {dispute.order.productName}
      </h1>

      <p className="font-mono text-sm text-ink-light mb-8">
        ₦{dispute.order.amountNgn.toLocaleString()} • {dispute.order.code}
      </p>

      <div className="border border-rule p-5 mb-8">
        <p className="text-sm text-ink-light mb-1">
          Opened by {dispute.openedBy}
        </p>

        {dispute.reason && (
          <p className="leading-relaxed">
            "{dispute.reason}"
          </p>
        )}
      </div>

      <p className="text-sm font-medium mb-3">
        Evidence ({dispute.evidence.length})
      </p>

      {dispute.evidence.length === 0 ? (
        <p className="text-ink-light text-sm mb-8">
          No evidence submitted yet.
        </p>
      ) : (
        <ul className="space-y-4 mb-8">
          {dispute.evidence.map((item) => (
            <li
              key={item.id}
              className="border border-rule p-4"
            >
              <p className="text-xs text-ink-light mb-2 font-mono uppercase tracking-wide">
                {item.type.replace('_', ' ')} • from {item.submittedBy} •{' '}
                {new Date(item.createdAt).toLocaleString()}
              </p>

              {item.type === 'photo' ||
              item.type === 'chat_screenshot' ? (
                <img
                  src={item.content}
                  alt={item.type}
                  className="max-h-72 border border-rule"
                />
              ) : (
                <p className="text-sm whitespace-pre-wrap">
                  {item.content}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="text-rust text-sm mb-4">
          {error}
        </p>
      )}

      {dispute.resolution ? (
        <div className="text-center py-6">
          <div className="flex justify-center mb-4">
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
              size={150}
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
            className="flex-1 bg-seal text-paper px-5 py-3 font-medium hover:bg-seal-dark transition-colors disabled:opacity-50"
          >
            Release funds to seller
          </button>

          <button
            onClick={() => resolve('REFUND')}
            disabled={resolving}
            className="flex-1 bg-rust text-paper px-5 py-3 font-medium hover:opacity-90 transition-colors disabled:opacity-50"
          >
            Refund buyer
          </button>
        </div>
      )}
    </div>
  );
}
