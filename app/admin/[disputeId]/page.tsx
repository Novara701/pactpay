import Link from 'next/link';
import { AdminDisputeClient } from './AdminDisputeClient';

export default function AdminDisputePage({ params }: { params: { disputeId: string } }) {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
      <div className="flex items-baseline justify-between mb-10">
        <div>
          <Link href="/admin" className="text-sm text-ink-light hover:text-ink underline-offset-4 hover:underline">
            ← All disputes
          </Link>
        </div>
      </div>
      <AdminDisputeClient disputeId={params.disputeId} />
    </main>
  );
}
