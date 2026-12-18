import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminDisputeClient } from './AdminDisputeClient';

export default function AdminDisputePage({ params }: { params: { disputeId: string } }) {
  return (
    <main className="mx-auto max-w-5xl px-5 sm:px-6 py-12 sm:py-16">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm text-ink-light hover:text-ink transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>All disputes</span>
      </Link>
      <AdminDisputeClient disputeId={params.disputeId} />
    </main>
  );
}
