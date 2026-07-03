import { Suspense } from 'react';
import { CallbackInner } from './CallbackInner';

// Suspense wrapper required by Next.js 14 when a child uses useSearchParams
export default function CallbackPage() {
  return (
    <Suspense fallback={
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="font-display text-2xl mb-2">Verifying your payment…</h1>
        <p className="text-ink-light">This takes a few seconds.</p>
      </main>
    }>
      <CallbackInner />
    </Suspense>
  );
}
