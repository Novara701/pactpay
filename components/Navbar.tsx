'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ShieldCheck } from 'lucide-react';
import { ArrowDiagonal } from './MotionPrimitives';

const NAV_LINKS = [
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#lookup', label: 'Open Link' },
  { href: '/#protection', label: 'Guarantees' },
  { href: '/admin', label: 'Disputes' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#08090C]/80 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex items-center justify-between h-18 py-3.5">
          {/* Brand wordmark */}
          <Link href="/" className="flex items-center gap-3 group" onClick={() => setMobileOpen(false)}>
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-white/10 to-white/[0.02] text-ink shadow-sm group-hover:border-brass/50 transition-colors">
              <ShieldCheck className="w-4 h-4 text-seal transition-transform duration-300 group-hover:scale-110" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-lg tracking-tight text-ink">
                pactpay<span className="text-brass">.</span>
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-light">
                <span className="h-1.5 w-1.5 rounded-full bg-seal animate-pulse" />
                escrow
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    active ? 'text-ink' : 'text-ink-light hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right CTA + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <Link
              href="/create"
              className="group hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-4 py-2.5 text-sm font-medium text-white shadow-ember hover:brightness-110 transition-all duration-200 active:scale-[0.98]"
            >
              <span>Create payment link</span>
              <ArrowDiagonal className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl border border-white/12 bg-white/[0.04] text-ink hover:bg-white/[0.08] transition-colors"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Animated mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-t border-white/[0.07] bg-[#0B0D12]/95 backdrop-blur-xl"
          >
            <div className="mx-auto max-w-6xl px-5 py-5 flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-ink-light hover:bg-white/[0.05] hover:text-ink transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-mono text-ink-muted">↗</span>
                </Link>
              ))}
              <Link
                href="/create"
                onClick={() => setMobileOpen(false)}
                className="group mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-5 py-3.5 text-sm font-medium text-white shadow-ember"
              >
                <span>Create payment link</span>
                <ArrowDiagonal className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
