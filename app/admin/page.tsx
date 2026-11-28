import Link from 'next/link';
import { AdminClient } from './AdminClient';

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
      <div className="flex items-baseline justify-between mb-10">
        <div>
          <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
            ← PactPay
          </Link>
          <h1 className="text-3xl sm:text-4xl font-display tracking-tight text-ink mt-2 mb-1">
            Admin · Disputes
          </h1>
        </div>
      </div>
      <AdminClient />
    </main>
  );
}
