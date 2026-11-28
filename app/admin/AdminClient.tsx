'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Input } from '@/components/ui';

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
      <main className="mx-auto max-w-lg px-6 py-20 text-center">
        <Card className="mx-auto max-w-md elevated p-10">
          <CardHeader>
            <CardTitle className="text-2xl">Admin access</CardTitle>
            <p className="text-ink-light mt-3">Enter the admin secret to review disputes.</p>
          </CardHeader>
          <CardContent className="pb-0 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                load(secret);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-sm font-medium mb-2 text-ink">Admin secret</label>
                <Input
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="••••••••"
                  className="font-mono text-sm"
                />
              </div>
              {error && (
                <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm">
                  {error}
                </div>
              )}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Checking…' : 'Enter'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (disputes.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-20 text-center">
        <Card className="mx-auto max-w-md elevated p-10">
          <CardHeader>
            <CardTitle className="text-xl">No open disputes</CardTitle>
            <p className="text-ink-light mt-3">All clear — nothing needs your attention right now.</p>
          </CardHeader>
          <CardContent className="pb-0">
            <Button variant="outline" asChild>
              <a href="/" className="w-full">← Back to PactPay</a>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-20">
      <div className="flex items-baseline justify-between mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mb-1">Admin · Disputes</h1>
          <p className="text-ink-light text-sm">{disputes.length} dispute{disputes.length !== 1 ? 's' : ''} needing review</p>
        </div>
        <Button variant="outline" asChild>
          <a href="/" className="flex items-center gap-2 px-4 py-2.5 text-sm">← Back to PactPay</a>
        </Button>
      </div>

      <ul className="space-y-3">
        {disputes.map((d) => (
          <li key={d.id} className="group">
            <Card className="elevated hover:shadow-lg transition-shadow duration-200 smooth">
              <a
                href={`/admin/${d.id}`}
                className="flex items-start justify-between gap-4 p-6 group-hover:bg-paper/dim transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium group-hover:underline underline-offset-4">
                    {d.order.productName}
                  </p>

                  <p className="text-sm text-ink-light mt-1">
                    ₦{d.order.amountNgn.toLocaleString()} · opened by {d.openedBy}
                  </p>

                  {d.reason && (
                    <p className="text-sm text-ink-light mt-2 line-clamp-1">
                      &quot;{d.reason}&quot;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 ml-2 shrink-0">
                  <Badge variant="secondary" className="text-[10px]">
                    {d.order.code}
                  </Badge>
                  <span className="text-xs font-mono text-ink-light whitespace-nowrap pt-1">
                    {new Date(d.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </a>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
