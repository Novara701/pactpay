'use client';

import { useEffect, useState } from 'react';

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
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load(secret);
        }}
        className="flex gap-3"
      >
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Admin secret"
          className="flex-1 border border-rule bg-transparent px-4 py-3 font-mono text-sm"
        />

        <button
          type="submit"
          className="border border-ink px-6 py-3 font-medium hover:bg-ink hover:text-paper transition-colors"
        >
          {loading ? 'Checking…' : 'Enter'}
        </button>

        {error && (
          <p className="text-rust text-sm basis-full">{error}</p>
        )}
      </form>
    );
  }

  if (disputes.length === 0) {
    return (
      <p className="text-ink-light">No open disputes right now.</p>
    );
  }

  return (
    <ul>
      {disputes.map((d) => (
        <li key={d.id} className="ledger-rule py-5">
          <a
            href={`/admin/${d.id}`}
            className="flex items-start justify-between gap-4 group"
          >
            <div>
              <p className="font-medium group-hover:underline underline-offset-4">
                {d.order.productName}
              </p>

              <p className="text-sm text-ink-light mt-1">
                ₦{d.order.amountNgn.toLocaleString()} · opened by {d.openedBy}
              </p>

              {d.reason && (
                <p className="text-sm text-ink-light mt-1 line-clamp-1">
                  &quot;{d.reason}&quot;
                </p>
              )}
            </div>

            <span className="font-mono text-xs text-ink-light whitespace-nowrap pt-1">
              {d.order.code}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
