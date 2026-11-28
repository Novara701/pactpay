'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Seal } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Input, Textarea } from '@/components/ui';

type Evidence = {
  id: string;
  type: string;
  submittedBy: string;
  content: string;
  createdAt: string;
};

type Dispute = {
  id: string;
  openedBy: string;
  reason: string | null;
  resolution: string | null;
  evidence: Evidence[];
} | null;

type OrderView = { code: string; productName: string; status: string };

const EVIDENCE_TYPES: { value: string; label: string; kind: 'file' | 'text' }[] = [
  { value: 'photo', label: 'Photo', kind: 'file' },
  { value: 'tracking_proof', label: 'Tracking proof', kind: 'text' },
  { value: 'chat_screenshot', label: 'Chat screenshot', kind: 'file' },
  { value: 'note', label: 'Note', kind: 'text' },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function DisputeClient({ order, dispute: initialDispute }: { order: OrderView; dispute: Dispute }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<string | null>(searchParams.get('role'));
  const [dispute, setDispute] = useState(initialDispute);
  const [reason, setReason] = useState('');
  const [evType, setEvType] = useState('note');
  const [evText, setEvText] = useState('');
  const [evFile, setEvFile] = useState<File | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!role) {
    return (
      <div className="mt-10 text-center py-12">
        <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-4">
          Who are you on this order?
        </h1>
        <p className="text-ink-light mb-8 max-w-md mx-auto">
          This tells us how to label what you submit.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => setRole('buyer')} className="flex-1 max-w-sm border border-rule bg-vault px-5 py-4 font-medium rounded-xl hover:bg-paper/dim transition-all duration-200 smooth">
            I’m the buyer
          </button>
          <button onClick={() => setRole('seller')} className="flex-1 max-w-sm bg-ink text-vault px-5 py-4 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98]">
            I’m the seller
          </button>
        </div>
      </div>
    );
  }

  async function handleOpenDispute(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setWorking(true);
    try {
      const res = await fetch(`/api/requests/${order.code}/dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openedBy: role, reason }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Couldn’t open a dispute.');
        return;
      }
      router.refresh();
      window.location.reload();
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.');
    } finally {
      setWorking(false);
    }
  }

  async function handleSubmitEvidence(e: React.FormEvent) {
    e.preventDefault();
    if (!dispute) return;
    setError(null);
    setWorking(true);
    try {
      const typeDef = EVIDENCE_TYPES.find((t) => t.value === evType)!;
      let content = evText;
      if (typeDef.kind === 'file') {
        if (!evFile) {
          setError('Choose a file to upload.');
          setWorking(false);
          return;
        }
        content = await fileToDataUrl(evFile);
      }
      if (!content) {
        setError('Add some content before submitting.');
        setWorking(false);
        return;
      }
      const res = await fetch(`/api/disputes/${dispute.id}/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: evType, submittedBy: role, content }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Couldn’t submit evidence.');
        return;
      }
      setDispute((d) => (d ? { ...d, evidence: [...d.evidence, json.evidence] } : d));
      setEvText('');
      setEvFile(null);
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.');
    } finally {
      setWorking(false);
    }
  }

  if (dispute?.resolution) {
    return (
      <div className="mt-10 text-center py-12">
        <div className="flex justify-center mb-8">
          <Seal
            label={dispute.resolution === 'RELEASE' ? 'Released' : 'Refunded'}
            sublabel={order.productName}
            tone={dispute.resolution === 'RELEASE' ? 'seal' : 'rust'}
            size={180}
          />
        </div>
        <Card className="max-w-sm mx-auto elevated p-8 text-center">
          <CardHeader>
            <CardTitle className="text-xl">
              {dispute.resolution === 'RELEASE' ? 'Funds released' : 'Buyer refunded'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-ink-light mb-6">
              {dispute.resolution === 'RELEASE'
                ? 'PactPay reviewed this dispute and released the funds to the seller.'
                : 'PactPay reviewed this dispute and refunded the buyer.'}
            </p>
          </CardContent>
        </Card>
        <EvidenceList items={dispute.evidence} />
      </div>
    );
  }

  if (!dispute) {
    return (
      <div className="mt-8">
        <p className="font-mono text-xs tracking-[0.2em] text-rust uppercase mb-2">Open a dispute</p>
        <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-4">{order.productName}</h1>
        <p className="text-ink-light leading-relaxed mb-8 max-w-lg">
          Opening a dispute pauses this order. An admin will review evidence
          from both sides and decide whether to release the funds to the seller
          or refund the buyer.
        </p>
        <Card className="elevated">
          <CardHeader className="pb-6">
            <CardTitle className="text-sm">What went wrong?</CardTitle>
          </CardHeader>
          <CardContent className="pb-0 space-y-4">
            <form onSubmit={handleOpenDispute} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2 text-ink">Describe the issue</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  required
                  className="w-full rounded-lg border border-rule bg-vault px-4 py-2.5 placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass"
                  placeholder="Item never arrived, doesn’t match the listing, etc."
                />
              </div>
              {error && (
                <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={working}
                className="w-full bg-ink text-vault px-5 py-4 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50 text-lg"
              >
                {working ? 'Opening…' : 'Open dispute'}
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="font-mono text-xs tracking-[0.2em] text-brass uppercase mb-2">Dispute under review</p>
      <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-2">{order.productName}</h1>
      {dispute.reason && <p className="text-ink-light leading-relaxed mb-8">&quot;{dispute.reason}&quot;</p>}

      <Card className="mb-8">
        <CardHeader className="pb-6">
          <CardTitle className="text-sm">Add evidence</CardTitle>
        </CardHeader>
        <CardContent className="pb-0 space-y-4">
          <form onSubmit={handleSubmitEvidence} className="space-y-4">
            <p className="text-sm font-medium text-ink">Evidence type</p>
            <select
              value={evType}
              onChange={(e) => { setEvType(e.target.value); setEvText(''); setEvFile(null); }}
              className="w-full h-11 rounded-lg border border-rule bg-vault px-4 py-2.5 text-sm focus:border-brass focus:ring-1 focus:ring-brass"
            >
              {EVIDENCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {EVIDENCE_TYPES.find((t) => t.value === evType)?.kind === 'file' ? (
              <div>
                <label className="block text-sm font-medium mb-2 text-ink">Upload file</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEvFile(e.target.files?.[0] ?? null)}
                  className="w-full block text-sm text-ink-light"
                />
              </div>
            ) : (
              <Textarea
                value={evText}
                onChange={(e) => setEvText(e.target.value)}
                rows={3}
                placeholder={evType === 'tracking_proof' ? 'Paste tracking link or status text' : 'Add a note'}
              />
            )}
            {error && (
              <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={working}
              className="w-full bg-ink text-vault px-5 py-4 font-medium rounded-xl hover:bg-ink/90 transition-all duration-200 smooth active:scale-[0.98] disabled:opacity-50 text-lg"
            >
              {working ? 'Submitting…' : 'Submit evidence'}
            </button>
          </form>
        </CardContent>
      </Card>

      <EvidenceList items={dispute.evidence} />
    </div>
  );
}

function EvidenceList({ items }: { items: Evidence[] }) {
  if (items.length === 0) {
    return <p className="text-ink-light text-sm mb-8">No evidence submitted yet.</p>;
  }
  return (
    <div>
      <p className="text-sm font-medium text-ink mb-4">Evidence submitted</p>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="rounded-lg border border-rule bg-vault p-4">
            <p className="text-xs font-mono text-ink-light mb-2 uppercase tracking-wide">
              {item.type.replace('_', ' ')} · from {item.submittedBy}
            </p>
            {item.type === 'photo' || item.type === 'chat_screenshot' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.content} alt={item.type} className="max-h-64 rounded-lg border border-rule" />
            ) : (
              <p className="text-sm whitespace-pre-wrap text-ink-light">{item.content}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
