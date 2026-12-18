import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CreateForm } from './CreateForm';

export default function CreatePage() {
  return (
    <main className="mx-auto max-w-2xl px-5 sm:px-6 py-12 sm:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-ink-light hover:text-ink transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to PactPay</span>
      </Link>

      <div className="mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brass mb-3">
          New Escrow Request
        </p>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink mb-3">
          Create a{' '}
          <em className="font-display italic font-normal text-brass">
            secure
          </em>{' '}
          payment link
        </h1>
        <p className="text-ink-light leading-relaxed max-w-xl">
          Describe what you&apos;re selling. PactPay initializes a Solana escrow vault and gives you a link you can send anywhere — Instagram, WhatsApp, or in person.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-white/10 bg-vault p-8 text-sm text-ink-light">
            Loading form…
          </div>
        }
      >
        <CreateForm />
      </Suspense>
    </main>
  );
}
