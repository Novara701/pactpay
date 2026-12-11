import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.08] bg-[#06070A] mt-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/[0.07]">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-seal">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-semibold text-lg tracking-tight text-ink">
                pactpay<span className="text-brass">.</span>
              </span>
            </Link>
            <p className="text-sm text-ink-light max-w-sm leading-relaxed">
              Escrow protection for deals made on Instagram, WhatsApp, or in person.
              Buyers pay in Naira via Paystack; funds lock as USDC on Solana until delivery is confirmed.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
              Navigation
            </p>
            <ul className="space-y-2.5 text-sm text-ink-light">
              <li>
                <Link href="/" className="hover:text-ink transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="/create" className="hover:text-ink transition-colors">
                  Create payment request
                </Link>
              </li>
              <li>
                <Link href="/#lookup" className="hover:text-ink transition-colors">
                  Open payment link
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-ink transition-colors">
                  Admin dispute console
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
              Settlement Architecture
            </p>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-light">Fiat Checkout</span>
                <span className="font-mono text-ink">Paystack (NGN)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-light">Vault Settlement</span>
                <span className="font-mono text-seal">Solana USDC Escrow</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-light">Dispute Protection</span>
                <span className="font-mono text-brass">2-Sided Evidence Review</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-ink-muted">
          <p>© {new Date().getFullYear()} PactPay Escrow Protocol</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-ink-light">
              <span className="h-1.5 w-1.5 rounded-full bg-seal" />
              Paystack · Solana Escrow
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
