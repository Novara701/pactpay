'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowDiagonal } from './MotionPrimitives';

const PILLARS = [
  {
    index: '01',
    title: 'Paystack Naira Checkout',
    description:
      'Buyers pay effortlessly in Naira via card, bank transfer, or USSD — no crypto wallet required to check out safely.',
    rail: 'Fiat Settlement · NGN',
    badge: 'Instant Verify',
    href: '/create',
  },
  {
    index: '02',
    title: 'Solana On-Chain Vault',
    description:
      'Upon payment confirmation, the equivalent USDC is locked in a deterministic Solana smart-contract vault tied to that order code.',
    rail: 'Program PDA · USDC',
    badge: 'Non-Custodial',
    href: '/create',
  },
  {
    index: '03',
    title: 'Open Courier Tracking',
    description:
      'Sellers log courier and tracking numbers in one place while buyers inspect every shipping transition in real time.',
    rail: 'Live Order Ledger',
    badge: 'Buyer Visibility',
    href: '/#lookup',
  },
  {
    index: '04',
    title: 'Two-Sided Dispute Vault',
    description:
      'If an item never arrives or misses specs, either party pauses release and uploads photo, tracking, or chat evidence for admin resolution.',
    rail: 'Evidence Arbitration',
    badge: 'Release or Refund',
    href: '/admin',
  },
];

export function ProtectionMatrix() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section id="protection" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-ink-muted uppercase mb-3">
              Protocol guarantees
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink leading-[1.1]">
              Built for real deals,{' '}
              <em className="font-display italic font-normal text-brass">
                verified end-to-end.
              </em>
            </h2>
          </div>
          <p className="text-xs font-mono text-ink-light max-w-xs leading-relaxed">
            Hover any guarantee row to inspect how PactPay protects both sides of a transaction.
          </p>
        </div>

        <div className="border-t border-white/[0.08]">
          {PILLARS.map((item, i) => {
            const isActive = hovered === i;
            return (
              <motion.div
                key={item.index}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="group relative border-b border-white/[0.08] transition-colors hover:bg-white/[0.025]"
              >
                <Link
                  href={item.href}
                  className="grid grid-cols-1 md:grid-cols-12 items-center gap-4 md:gap-6 py-7 sm:py-9 px-2 sm:px-4"
                >
                  {/* Index + Title */}
                  <div className="md:col-span-5 flex items-baseline gap-5">
                    <span
                      className={`font-mono text-xs transition-colors ${
                        isActive ? 'text-brass' : 'text-ink-muted'
                      }`}
                    >
                      {item.index}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="md:col-span-4 text-sm text-ink-light leading-relaxed">
                    {item.description}
                  </p>

                  {/* Rail + Arrow */}
                  <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
                    <div className="text-left md:text-right">
                      <span className="block font-mono text-xs text-ink">
                        {item.badge}
                      </span>
                      <span className="block font-mono text-[11px] text-ink-muted">
                        {item.rail}
                      </span>
                    </div>
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
                        isActive
                          ? 'border-brass bg-brass text-white scale-105'
                          : 'border-white/12 bg-white/[0.03] text-ink-light'
                      }`}
                    >
                      <ArrowDiagonal className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
