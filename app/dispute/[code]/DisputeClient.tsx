'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Upload, AlertCircle, UserCheck, Store } from 'lucide-react';
import {
  Seal,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Textarea,
  Select,
} from '@/components/ui';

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
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-8 text-center py-8"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass mb-3">
          Dispute Center · #{order.code}
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink mb-3">
          Who are you on this order?
        </h1>
        <p className="text-ink-light text-sm mb-8 max-w-md mx-auto">
          This labels your dispute statements and evidence clearly for the reviewing admin.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setRole('buyer')}
            className="flex flex-col items-center gap-3 rounded-2xl border border-white/15 bg-vault p-6 hover:border-brass/60 hover:bg-white/[0.04] transition-all"
          >
            <UserCheck className="w-6 h-6 text-brass" />
            <span className="font-medium text-ink">I’m the buyer</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('seller')}
            className="flex flex-col items-center gap-3 rounded-2xl border border-white/15 bg-vault p-6 hover:border-seal/60 hover:bg-white/[0.04] transition-all"
          >
            <Store className="w-6 h-6 text-seal" />
            <span className="font-medium text-ink">I’m the seller</span>
          </button>
        </div>
      </motion.div>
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
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 py-6">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <Seal
              label={dispute.resolution === 'RELEASE' ? 'Released' : 'Refunded'}
              sublabel={order.productName}
              tone={dispute.resolution === 'RELEASE' ? 'seal' : 'rust'}
              size={180}
            />
          </div>
          <Card variant="elevated" className="max-w-md mx-auto p-8 text-center">
            <CardHeader>
              <CardTitle className="text-xl">
                {dispute.resolution === 'RELEASE' ? 'Funds released' : 'Buyer refunded'}
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-0">
              <p className="text-sm text-ink-light leading-relaxed">
                {dispute.resolution === 'RELEASE'
                  ? 'PactPay reviewed this dispute and released the funds to the seller.'
                  : 'PactPay reviewed this dispute and refunded the buyer.'}
              </p>
            </CardContent>
          </Card>
        </div>
        <EvidenceList items={dispute.evidence} />
      </motion.div>
    );
  }

  if (!dispute) {
    return (
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <p className="font-mono text-[11px] tracking-[0.22em] text-rust uppercase mb-2">
            Open a dispute · #{order.code}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink mb-3">
            {order.productName}
          </h1>
          <p className="text-sm text-ink-light leading-relaxed max-w-lg">
            Opening a dispute freezes escrow release. A PactPay admin will review evidence from both sides before deciding whether to release funds or refund.
          </p>
        </div>

        <Card variant="elevated" className="p-6 sm:p-8">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">What went wrong?</CardTitle>
          </CardHeader>
          <CardContent className="pb-0">
            <form onSubmit={handleOpenDispute} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2 text-ink">Describe the issue</label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  required
                  placeholder="Item never arrived, doesn’t match the listing, damaged on arrival, etc."
                />
              </div>
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              <Button type="submit" disabled={working} size="lg" className="w-full">
                {working ? 'Opening dispute…' : 'Open dispute'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2.5 mb-2">
          <Badge variant="warning">Dispute under review</Badge>
          <span className="font-mono text-xs text-ink-muted">Submitting as {role}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink mb-2">
          {order.productName}
        </h1>
        {dispute.reason && (
          <p className="text-sm text-ink-light leading-relaxed">
            “{dispute.reason}”
          </p>
        )}
      </div>

      <Card variant="elevated" className="p-6 sm:p-8">
        <CardHeader className="pb-4 border-b border-white/[0.08] mb-5">
          <CardTitle className="text-lg">Add evidence</CardTitle>
        </CardHeader>
        <CardContent className="pb-0">
          <form onSubmit={handleSubmitEvidence} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-ink">Evidence type</label>
              <Select
                value={evType}
                onChange={(e) => {
                  setEvType(e.target.value);
                  setEvText('');
                  setEvFile(null);
                }}
              >
                {EVIDENCE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </div>

            {EVIDENCE_TYPES.find((t) => t.value === evType)?.kind === 'file' ? (
              <div>
                <label className="block text-sm font-medium mb-2 text-ink">Upload image</label>
                <label className="flex items-center justify-center gap-2.5 rounded-xl border border-dashed border-white/20 bg-[#090B10] px-4 py-6 text-sm text-ink-light hover:border-brass/60 hover:text-ink cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-brass" />
                  <span>{evFile ? evFile.name : 'Choose photo or screenshot'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEvFile(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </label>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium mb-2 text-ink">Details</label>
                <Textarea
                  value={evText}
                  onChange={(e) => setEvText(e.target.value)}
                  rows={3}
                  placeholder={evType === 'tracking_proof' ? 'Paste tracking link or status text' : 'Add a clear note'}
                />
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rust/40 bg-rustLight px-4 py-3 text-rust text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" disabled={working} size="lg" className="w-full">
              {working ? 'Submitting…' : 'Submit evidence'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <EvidenceList items={dispute.evidence} />
    </motion.div>
  );
}

function EvidenceList({ items }: { items: Evidence[] }) {
  if (items.length === 0) {
    return (
      <p className="text-ink-muted text-sm font-mono py-2">
        No evidence submitted yet.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
        Evidence Log ({items.length})
      </p>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-white/[0.08] bg-vault p-5"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <Badge variant={item.submittedBy === 'buyer' ? 'warning' : 'success'}>
                {item.type.replace('_', ' ')} · {item.submittedBy}
              </Badge>
              <span className="font-mono text-[11px] text-ink-muted">
                {new Date(item.createdAt).toLocaleString()}
              </span>
            </div>
            {item.type === 'photo' || item.type === 'chat_screenshot' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.content}
                alt={item.type}
                className="max-h-72 rounded-xl border border-white/10"
              />
            ) : (
              <p className="text-sm whitespace-pre-wrap text-ink leading-relaxed">
                {item.content}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
