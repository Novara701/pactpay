import Link from 'next/link';
import { AdminClient } from './AdminClient';

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 sm:py-20">
      <Link href="/" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
        ← PactPay
      </Link>
      <h1 className="font-display text-3xl mt-6 mb-8">Admin · Disputes</h1>
      <AdminClient />
    </main>
  );
}
