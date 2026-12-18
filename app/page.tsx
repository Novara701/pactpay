import Link from 'next/link';
import { HeroPortal } from '@/components/HeroPortal';
import { ScrollStatement, ArrowDiagonal, Reveal } from '@/components/MotionPrimitives';
import { ChannelGrid } from '@/components/ChannelGrid';
import { InteractiveTools } from '@/components/InteractiveTools';
import { WorkflowShowcase } from '@/components/WorkflowShowcase';
import { ProtectionMatrix } from '@/components/ProtectionMatrix';

const STATEMENT_SEGMENTS = [
  { text: 'We' },
  { text: 'don’t' },
  { text: 'just' },
  { text: 'process' },
  { text: 'payments' },
  { text: '—' },
  { text: 'we' },
  { text: 'lock' },
  { text: 'trust', accent: 'ember' as const },
  { text: 'into' },
  { text: 'every' },
  { text: 'deal.', accent: 'italic' as const },
  { text: 'Paystack' },
  { text: 'Naira' },
  { text: 'rails' },
  { text: 'meet' },
  { text: 'Solana', accent: 'seal' as const },
  { text: 'escrow.' },
];

export default function LandingPage() {
  return (
    <main>
      <HeroPortal />

      <ScrollStatement
        eyebrow="Built for social & direct commerce"
        segments={STATEMENT_SEGMENTS}
      />

      <ChannelGrid />

      <InteractiveTools />

      <WorkflowShowcase />

      <ProtectionMatrix />

      {/* Closing CTA Banner */}
      <section className="py-12 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#131722] via-[#0D0F15] to-[#08090C] p-8 sm:p-14 text-center shadow-card">
              <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-[#FF5A36]/15 blur-[100px]" />
              <p className="relative font-mono text-[11px] uppercase tracking-[0.24em] text-brass mb-4">
                Ready in 30 seconds
              </p>
              <h2 className="relative text-3xl sm:text-5xl font-semibold tracking-tight text-ink mb-4 max-w-2xl mx-auto leading-[1.1]">
                Protect your next deal{' '}
                <em className="font-display italic font-normal text-brass">
                  before
                </em>{' '}
                money moves.
              </h2>
              <p className="relative text-sm sm:text-base text-ink-light max-w-lg mx-auto mb-8 leading-relaxed">
                Create an escrow payment link right now and share it directly in your buyer’s chat.
              </p>
              <div className="relative flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/create"
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-7 py-4 text-sm sm:text-base font-medium text-white shadow-ember hover:brightness-110 transition-all active:scale-[0.98]"
                >
                  <span>Create a payment request</span>
                  <ArrowDiagonal className="w-4 h-4" />
                </Link>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-4 text-sm sm:text-base font-medium text-ink hover:bg-white/[0.08] transition-colors"
                >
                  Admin dispute console
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
