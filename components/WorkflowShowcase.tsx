'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, MessageSquare, Link2, Lock, Truck, CheckCircle2 } from 'lucide-react';
import { ArrowDiagonal } from './MotionPrimitives';

const STEPS = [
  {
    n: '01',
    tag: 'Strike the deal',
    title: 'Agree anywhere',
    body: 'On Instagram, WhatsApp, Telegram, or face-to-face — wherever buyer and seller already talk. Keep your normal workflow.',
    metric: '0 min setup',
    meta: 'Works in any DM',
    icon: MessageSquare,
    accent: 'from-cyan-500/20 to-transparent',
    preview: (
      <div className="space-y-3 font-mono text-xs">
        <div className="rounded-xl border border-white/10 bg-black/40 p-3.5 max-w-[85%]">
          <p className="text-ink-muted mb-1">Buyer · WhatsApp</p>
          <p className="text-ink font-sans text-sm">“Is the iPhone 14 Pro 256GB still ₦150,000? Can we use escrow?”</p>
        </div>
        <div className="rounded-xl border border-brass/30 bg-brass/10 p-3.5 max-w-[85%] ml-auto">
          <p className="text-brass mb-1">Seller · Reply</p>
          <p className="text-ink font-sans text-sm">“Yes — sending you the PactPay link right now.”</p>
        </div>
      </div>
    ),
  },
  {
    n: '02',
    tag: 'Generate link',
    title: 'Request secure payment',
    body: 'One concise form: product name, Naira price, delivery window, and your Solana wallet. PactPay initializes an on-chain escrow account.',
    metric: 'Instant PDA',
    meta: 'Solana Escrow Link',
    icon: Link2,
    accent: 'from-[#FF5A36]/20 to-transparent',
    preview: (
      <div className="rounded-xl border border-white/12 bg-black/50 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-ink-muted">REQUEST LINK</span>
          <span className="text-seal">SOLANA INITIALIZED</span>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 font-mono text-xs text-ink flex items-center justify-between">
          <span>pactpay.app/pay/8Ghk29Lm</span>
          <span className="text-brass">COPY</span>
        </div>
        <div className="flex items-center justify-between text-xs text-ink-light pt-1">
          <span>iPhone 14 Pro, 256GB</span>
          <span className="font-mono text-ink">₦150,000</span>
        </div>
      </div>
    ),
  },
  {
    n: '03',
    tag: 'Lock funds',
    title: 'Buyer pays into escrow',
    body: 'The buyer reviews exact product terms before paying Naira via Paystack. Funds convert and lock as USDC in the smart contract — never in the seller’s pocket yet.',
    metric: 'Paystack → USDC',
    meta: 'Non-custodial hold',
    icon: Lock,
    accent: 'from-emerald-500/20 to-transparent',
    preview: (
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300">
            <ShieldCheck className="w-4 h-4" />
            FUNDS LOCKED ON-CHAIN
          </span>
          <span className="font-mono text-xs text-ink-light">100%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
          />
        </div>
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-ink-light">Paid via Paystack</span>
          <span className="text-ink">USDC Vault Secured</span>
        </div>
      </div>
    ),
  },
  {
    n: '04',
    tag: 'Transparent shipping',
    title: 'Seller ships, buyer tracks',
    body: 'Once funds are secured, the seller logs courier and tracking number. Both sides see live delivery milestones on an open tracking ledger.',
    metric: '4 Live Stages',
    meta: 'Courier + Tracking ID',
    icon: Truck,
    accent: 'from-cyan-500/20 to-transparent',
    preview: (
      <div className="rounded-xl border border-white/12 bg-black/50 p-4 space-y-2.5 text-xs">
        {[
          { label: 'Funds Secured', done: true },
          { label: 'Shipped · DHL Express', done: true },
          { label: 'In Transit', active: true },
          { label: 'Delivered', done: false },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  item.done
                    ? 'bg-seal'
                    : item.active
                    ? 'bg-brass animate-pulse'
                    : 'bg-white/15'
                }`}
              />
              <span className={item.done || item.active ? 'text-ink' : 'text-ink-muted'}>
                {item.label}
              </span>
            </div>
            <span className="font-mono text-[10px] text-ink-light">
              {item.done ? 'VERIFIED' : item.active ? 'ACTIVE' : 'PENDING'}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    n: '05',
    tag: 'Release or arbitrate',
    title: 'Confirm — or raise it',
    body: 'Buyer clicks Confirm Delivery and USDC releases straight to the seller’s Solana wallet. If anything goes wrong, either party can open a dispute with photo & chat evidence.',
    metric: 'Auto Release',
    meta: 'Or Neutral Dispute',
    icon: CheckCircle2,
    accent: 'from-[#FF5A36]/20 to-transparent',
    preview: (
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 space-y-1.5">
          <p className="font-mono text-[10px] text-emerald-300 uppercase">Happy Path</p>
          <p className="font-medium text-ink">Confirm Delivery</p>
          <p className="text-ink-light leading-snug">USDC released to seller wallet instantly.</p>
        </div>
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 space-y-1.5">
          <p className="font-mono text-[10px] text-red-300 uppercase">Protection</p>
          <p className="font-medium text-ink">Open Dispute</p>
          <p className="text-ink-light leading-snug">Freeze vault & submit evidence for review.</p>
        </div>
      </div>
    ),
  },
];

export function WorkflowShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % STEPS.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused]);

  const current = STEPS[active];
  const ActiveIcon = current.icon;

  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-brass uppercase mb-3">
              How a deal moves through PactPay
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink leading-[1.1]">
              Five steps from chat{' '}
              <em className="font-display italic font-normal text-brass">
                to settlement.
              </em>
            </h2>
          </div>
          <p className="text-sm text-ink-light max-w-sm leading-relaxed">
            Every stage is explicit, inspectable, and cryptographically enforced so neither buyer nor seller relies on blind faith.
          </p>
        </div>

        {/* Main architectural stage card (inspired by Askane horizontal offer showcase) */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative rounded-3xl border border-white/12 bg-[#0D0F15] p-6 sm:p-10 lg:p-12 overflow-hidden shadow-card"
        >
          {/* Ambient corner glow per active card */}
          <div
            className={`pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-gradient-to-br ${current.accent} blur-3xl transition-all duration-700`}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.n}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center min-h-[280px]"
            >
              {/* Left info */}
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-4">
                  <span className="font-display italic text-5xl sm:text-6xl text-white/20 leading-none select-none">
                    {current.n}
                  </span>
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                    <ActiveIcon className="w-3.5 h-3.5 text-brass" />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-light">
                      {current.tag}
                    </span>
                  </div>
                </div>

                <h3 className="text-2xl sm:text-4xl font-semibold tracking-tight text-ink">
                  {current.title}
                </h3>

                <p className="text-base text-ink-light leading-relaxed max-w-lg">
                  {current.body}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                      Stage Spec
                    </span>
                    <span className="font-mono text-sm text-ink">
                      {current.metric}
                    </span>
                  </div>
                  <Link
                    href="/create"
                    className="group inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper hover:bg-white transition-all"
                  >
                    <span>Start a deal</span>
                    <ArrowDiagonal className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right live visual preview */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-white/10 bg-[#08090C]/90 p-5 sm:p-6 shadow-md">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.07]">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
                      {current.meta}
                    </span>
                  </div>
                  {current.preview}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Segmented bottom progress tabs (directly inspired by Askane video!) */}
          <div className="mt-10 pt-6 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-5 gap-3">
            {STEPS.map((step, idx) => {
              const isActive = idx === active;
              return (
                <button
                  key={step.n}
                  type="button"
                  onClick={() => setActive(idx)}
                  className="group text-left focus:outline-none"
                >
                  <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden mb-2.5">
                    {isActive ? (
                      <motion.div
                        key={`bar-${active}-${paused}`}
                        initial={{ width: '0%' }}
                        animate={{ width: paused ? '100%' : '100%' }}
                        transition={{
                          duration: paused ? 0.2 : 5.2,
                          ease: 'linear',
                        }}
                        className="h-full bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A]"
                      />
                    ) : (
                      <div
                        className={`h-full transition-all duration-300 ${
                          idx < active ? 'w-full bg-white/30' : 'w-0'
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? 'text-brass' : 'text-ink-muted'
                      }`}
                    >
                      {step.n}
                    </span>
                    <span
                      className={`text-xs font-medium truncate transition-colors ${
                        isActive
                          ? 'text-ink'
                          : 'text-ink-light group-hover:text-ink'
                      }`}
                    >
                      {step.tag}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
