'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';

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
    <Card className="elevated">
      <CardHeader className="pb-6">
        <CardTitle className="text-sm">Open a payment link</CardTitle>
      </CardHeader>
      <CardContent className="pb-0 space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <Input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="pactpay.app/pay/8Ghk29Lm"
            className="flex-1 font-mono text-sm placeholder:text-ink-light/60"
            aria-label="Payment link or code"
          />
          <Button type="submit" className="whitespace-nowrap">
            Open link
          </Button>
          {error && (
            <div className="rounded-lg border border-rustLight bg-rustLight/50 px-4 py-3 text-rust text-sm sm:basis-full">
              {error}
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
