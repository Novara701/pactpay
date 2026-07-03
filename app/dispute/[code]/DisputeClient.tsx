'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Seal } from '@/components/Seal';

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
      <div className="mt-10">
        <h1 className="font-display text-2xl mb-4">Who are you on this order?</h1>
        <p className="text-ink-light mb-6">This tells us how to label what you submit.</p>
        <div className="flex gap-3">
          <button onClick={() => setRole('buyer')} className="flex-1 border border-ink px-5 py-3 font-medium hover:bg-ink hover:text-paper transition-colors">
            I&apos;m the buyer
          </button>
          <button onClick={() => setRole('seller')} className="flex-1 border border-ink px-5 py-3 font-medium hover:bg-ink hover:text-paper transition-colors">
            I&apos;m the seller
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
        setError(json.error || 'Couldn\u2019t open a dispute.');
        return;
      }
      router.refresh();
      window.location.reload();
    } catch {
      setError('Couldn\u2019t reach the server. Check your connection and try again.');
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
        setError(json.error || 'Couldn\u2019t submit evidence.');
        return;
      }
      setDispute((d) => (d ? { ...d, evidence: [...d.evidence, json.evidence] } : d));
      setEvText('');
      setEvFile(null);
    } catch {
      setError('Couldn\u2019t reach the server. Check your connection and try again.');
    } finally {
      setWorking(false);
    }
  }

  if (dispute?.resolution) {
    return (
      <div className="mt-10">
        <div className="text-center py-6 mb-8">
          <div className="flex justify-center mb-6">
            <Seal
              label={dispute.resolution === 'RELEASE' ? 'Released' : 'Refunded'}
              sublabel={order.productName}
              tone={dispute.resolution === 'RELEASE' ? 'seal' : 'rust'}
              size={170}
            />
          </div>
          <p className="text-ink-light">
            {dispute.resolution === 'RELEASE'
              ? 'PactPay reviewed this dispute and released the funds to the seller.'
              : 'PactPay reviewed this dispute and refunded the buyer.'}
          </p>
        </div>
        <EvidenceList items={dispute.evidence} />
      </div>
    );
  }

  if (!dispute) {
    return (
      <div className="mt-8">
        <p className="font-mono text-xs tracking-[0.2em] text-rust uppercase mb-2">Open a dispute</p>
        <h1 className="font-display text-3xl mb-6">{order.productName}</h1>
        <p className="text-ink-light leading-relaxed mb-6">
          Opening a dispute pauses this order. An admin will review evidence from both sides and decide
          whether to release the funds to the seller or refund the buyer.
        </p>
        <form onSubmit={handleOpenDispute} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">What went wrong?</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              required
              className="w-full border border-rule bg-transparent px-3 py-2.5"
              placeholder="Describe the issue — item never arrived, doesn't match the listing, etc."
            />
          </div>
          {error && <p className="text-rust text-sm">{error}</p>}
          <button
            type="submit"
            disabled={working}
            className="w-full border border-rust text-rust px-5 py-3 font-medium hover:bg-rust hover:text-paper transition-colors disabled:opacity-50"
          >
            {working ? 'Opening…' : 'Open dispute'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="font-mono text-xs tracking-[0.2em] text-brass-dark uppercase mb-2">Dispute under review</p>
      <h1 className="font-display text-3xl mb-2">{order.productName}</h1>
      {dispute.reason && <p className="text-ink-light leading-relaxed mb-8">&quot;{dispute.reason}&quot;</p>}

      <form onSubmit={handleSubmitEvidence} className="border border-rule p-5 mb-8 space-y-4">
        <p className="text-sm font-medium">Add evidence</p>
        <select
          value={evType}
          onChange={(e) => { setEvType(e.target.value); setEvText(''); setEvFile(null); }}
          className="w-full border border-rule bg-transparent px-3 py-2.5"
        >
          {EVIDENCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        {EVIDENCE_TYPES.find((t) => t.value === evType)?.kind === 'file' ? (
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setEvFile(e.target.files?.[0] ?? null)}
            className="w-full text-sm"
          />
        ) : (
          <textarea
            value={evText}
            onChange={(e) => setEvText(e.target.value)}
            rows={3}
            placeholder={evType === 'tracking_proof' ? 'Paste tracking link or status text' : 'Add a note'}
            className="w-full border border-rule bg-transparent px-3 py-2.5"
          />
        )}
        {error && <p className="text-rust text-sm">{error}</p>}
        <button
          type="submit"
          disabled={working}
          className="w-full border border-ink px-5 py-2.5 font-medium hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
        >
          {working ? 'Submitting…' : 'Submit evidence'}
        </button>
      </form>

      <EvidenceList items={dispute.evidence} />
    </div>
  );
}

function EvidenceList({ items }: { items: Evidence[] }) {
  if (items.length === 0) {
    return <p className="text-ink-light text-sm">No evidence submitted yet.</p>;
  }
  return (
    <div>
      <p className="text-sm font-medium mb-3">Evidence submitted</p>
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="border border-rule p-4">
            <p className="text-xs text-ink-light mb-2 font-mono uppercase tracking-wide">
              {item.type.replace('_', ' ')} · from {item.submittedBy}
            </p>
            {item.type === 'photo' || item.type === 'chat_screenshot' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.content} alt={item.type} className="max-h-64 border border-rule" />
            ) : (
              <p className="text-sm whitespace-pre-wrap">{item.content}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
