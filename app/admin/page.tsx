import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminClient } from './AdminClient';

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-ink-light hover:text-ink transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to PactPay</span>
      </Link>
      <div className="mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass mb-2">
          Arbitration Console
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          Admin · Disputes
        </h1>
      </div>
      <AdminClient />
    </main>
  );
}
