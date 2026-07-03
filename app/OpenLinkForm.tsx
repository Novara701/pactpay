'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function extractCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/\/pay\/([A-Za-z0-9]+)/);
  if (match) return match[1];
  if (/^[A-Za-z0-9]{4,16}$/.test(trimmed)) return trimmed;
  return null;
}

export function OpenLinkForm() {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = extractCode(value);
    if (!code) {
      setError('Paste the full link, or just the code at the end of it.');
      return;
    }
    setError(null);
    router.push(`/pay/${code}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="pactpay.app/pay/8Ghk29Lm"
        className="flex-1 border border-rule bg-transparent px-4 py-3 font-mono text-sm placeholder:text-ink-light/60"
        aria-label="Payment link or code"
      />
      <button
        type="submit"
        className="border border-ink px-6 py-3 font-medium hover:bg-ink hover:text-paper transition-colors whitespace-nowrap"
      >
        Open link
      </button>
      {error && <p className="text-rust text-sm sm:basis-full">{error}</p>}
    </form>
  );
}
