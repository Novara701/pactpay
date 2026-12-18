'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ShieldCheck, Lock, ArrowDown } from 'lucide-react';
import { ArrowDiagonal } from './MotionPrimitives';

export function HeroPortal() {
  const portalRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  // Normalized pointer position (-0.5 to 0.5) & pixel coordinates inside portal
  const rawX = useMotionValue(190);
  const rawY = useMotionValue(190);
  const lensX = useSpring(rawX, { stiffness: 170, damping: 24, mass: 0.7 });
  const lensY = useSpring(rawY, { stiffness: 170, damping: 24, mass: 0.7 });

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const tiltX = useSpring(useTransform(normY, [-0.5, 0.5], [4, -4]), {
    stiffness: 120,
    damping: 20,
  });
  const tiltY = useSpring(useTransform(normX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 120,
    damping: 20,
  });

  // Gentle autonomous figure-8 orbit when user is not moving pointer inside portal
  useEffect(() => {
    if (isHovering) return;
    let rafId: number;
    const start = performance.now();

    const tick = (now: number) => {
      const el = portalRef.current;
      const w = el ? el.clientWidth : 380;
      const h = el ? el.clientHeight : 440;
      const t = (now - start) / 1000;
      const cx = w * 0.5 + Math.sin(t * 0.85) * (w * 0.22);
      const cy = h * 0.48 + Math.sin(t * 1.4) * (h * 0.16);
      rawX.set(cx);
      rawY.set(cy);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isHovering, rawX, rawY]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = portalRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    rawX.set(x);
    rawY.set(y);
    normX.set(x / rect.width - 0.5);
    normY.set(y / rect.height - 0.5);
  }

  // Mask string for the revealed illuminated inner vault layer
  const clipPath = useTransform([lensX, lensY], ([x, y]) => `circle(76px at ${x}px ${y}px)`);
  const orbLeft = useTransform(lensX, (x) => x - 76);
  const orbTop = useTransform(lensY, (y) => y - 76);

  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
      {/* Ambient directional lighting inspired by FinSight + Factura */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-[420px] w-[520px] -translate-x-1/2 rounded-full bg-cyan-500/[0.08] blur-[120px]" />
      <div className="pointer-events-none absolute top-20 right-1/4 h-[380px] w-[420px] translate-x-1/4 rounded-full bg-[#FF5A36]/[0.07] blur-[120px]" />

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left editorial column */}
          <div className="lg:col-span-6 space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md"
            >
              <span className="flex h-2 w-2 rounded-full bg-seal animate-pulse" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-ink-light">
                Escrow for deals made anywhere
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-4xl sm:text-6xl lg:text-[4rem] font-semibold tracking-tight leading-[1.05] text-ink"
            >
              Pay securely,{' '}
              <em className="font-display italic font-normal text-brass">
                wherever
              </em>{' '}
              you do business.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="text-base sm:text-lg text-ink-light leading-relaxed max-w-xl"
            >
              Strike the deal on Instagram, WhatsApp, or in person. PactPay
              turns your agreement into a verifiable checkout link — holding
              Naira payments as USDC in Solana escrow until the buyer has the
              goods.
            </motion.p>

            {/* Dual contrasting CTAs inspired by Askane */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <Link
                href="/create"
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] px-6 py-4 text-sm sm:text-base font-medium text-white shadow-ember hover:brightness-110 transition-all duration-200 active:scale-[0.98]"
              >
                <span>Create a payment request</span>
                <ArrowDiagonal className="w-4 h-4" />
              </Link>

              <a
                href="#lookup"
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-ink px-6 py-4 text-sm sm:text-base font-medium text-paper hover:bg-white transition-all duration-200 active:scale-[0.98]"
              >
                <span>Open a payment link</span>
                <ArrowDiagonal className="w-4 h-4" />
              </a>
            </motion.div>

            {/* Quick telemetry bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-ink-light"
            >
              <span className="inline-flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-seal" />
                Paystack NGN Checkout
              </span>
              <span className="text-white/15">/</span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-brass" />
                Solana Smart-Contract Lock
              </span>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-1.5 text-ink hover:text-brass transition-colors ml-auto sm:ml-0"
              >
                <span>See flow</span>
                <ArrowDown className="w-3 h-3" />
              </a>
            </motion.div>
          </div>

          {/* Right interactive Arch Portal + Cursor Refraction Orb */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <motion.div
              ref={portalRef}
              onPointerEnter={() => setIsHovering(true)}
              onPointerLeave={() => {
                setIsHovering(false);
                normX.set(0);
                normY.set(0);
              }}
              onPointerMove={handlePointerMove}
              style={{
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 1000,
              }}
              className="relative w-full max-w-[430px] h-[470px] sm:h-[510px] rounded-t-[240px] rounded-b-2xl overflow-hidden border border-white/15 bg-[#090B10] shadow-card cursor-crosshair select-none"
            >
              {/* Dual-tone architectural rim light (cool cyan left, warm ember right — Factura) */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_55%,rgba(56,189,248,0.22),transparent_52%),radial-gradient(circle_at_88%_55%,rgba(255,90,54,0.24),transparent_52%)]" />

              {/* Subtle dot-matrix halftone pattern base layer */}
              <div
                className="pointer-events-none absolute inset-0 opacity-65"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(245,244,240,0.24) 1px, transparent 1px)',
                  backgroundSize: '8px 8px',
                }}
              />

              {/* Architectural Columns + Vault SVG (Base Monochrome Halftone Layer) */}
              <svg
                viewBox="0 0 420 500"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="col-left" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(56,189,248,0.38)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.03)" />
                  </linearGradient>
                  <linearGradient id="col-right" x1="1" y1="0" x2="0" y2="0">
                    <stop offset="0%" stopColor="rgba(255,90,54,0.40)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.03)" />
                  </linearGradient>
                  <pattern
                    id="halftone-dots"
                    width="6"
                    height="6"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="2" cy="2" r="1.15" fill="rgba(245,244,240,0.45)" />
                  </pattern>
                </defs>

                {/* Left & right classical chamber pillars */}
                <rect x="26" y="120" width="54" height="350" rx="4" fill="url(#col-left)" opacity="0.55" />
                <rect x="22" y="108" width="62" height="14" rx="2" fill="rgba(255,255,255,0.12)" />
                <rect x="340" y="120" width="54" height="350" rx="4" fill="url(#col-right)" opacity="0.55" />
                <rect x="336" y="108" width="62" height="14" rx="2" fill="rgba(255,255,255,0.12)" />

                {/* Halftone Vault Ring */}
                <circle
                  cx="210"
                  cy="245"
                  r="118"
                  fill="url(#halftone-dots)"
                  opacity="0.35"
                />
                <circle
                  cx="210"
                  cy="245"
                  r="118"
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="210"
                  cy="245"
                  r="86"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
              </svg>

              {/* Base Centerpiece Copy inside Arch */}
              <div className="relative z-10 flex flex-col items-center justify-center h-full px-8 text-center">
                <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-ink-light mb-2">
                  On-Chain Settlement
                </span>
                <p className="font-display italic text-3xl sm:text-4xl text-ink leading-tight">
                  Funds Held,
                </p>
                <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink mb-4">
                  Not Handed Over
                </p>
                <p className="text-xs sm:text-sm text-ink-light max-w-[230px] leading-relaxed mb-6">
                  Move cursor to inspect the live escrow vault layer.
                </p>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-1.5 font-mono text-[11px] text-ink-light backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-seal" />
                  NGN → USDC VAULT
                </div>
              </div>

              {/* REVEALED FULL-COLOR LUMINOUS LAYER (Clipped by interactive cursor orb!) */}
              <motion.div
                style={{ clipPath }}
                className="pointer-events-none absolute inset-0 z-20 bg-[#0A131A]"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_40%,rgba(16,185,129,0.45),transparent_55%),radial-gradient(circle_at_75%_60%,rgba(255,90,54,0.42),transparent_55%)]" />
                <svg viewBox="0 0 420 500" className="absolute inset-0 w-full h-full" aria-hidden="true">
                  <circle cx="210" cy="245" r="120" fill="rgba(16,185,129,0.14)" stroke="#10B981" strokeWidth="2.5" />
                  <circle cx="210" cy="245" r="88" fill="none" stroke="#FF5A36" strokeWidth="1.5" strokeDasharray="3 5" />
                  <circle cx="210" cy="245" r="56" fill="rgba(255,90,54,0.14)" stroke="#38BDF8" strokeWidth="1.2" />
                </svg>
                <div className="relative flex flex-col items-center justify-center h-full px-8 text-center">
                  <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-emerald-300 mb-2">
                    Solana Escrow Verified
                  </span>
                  <p className="font-display italic text-3xl sm:text-4xl text-white leading-tight">
                    100% Locked,
                  </p>
                  <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-emerald-300 mb-4">
                    Zero Blind Trust
                  </p>
                  <p className="text-xs sm:text-sm text-white/85 max-w-[230px] leading-relaxed mb-6">
                    Released automatically when buyer confirms delivery.
                  </p>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-4 py-1.5 font-mono text-[11px] text-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    FUNDS SECURED
                  </div>
                </div>
              </motion.div>

              {/* Floating Glass Refraction Orb Frame */}
              <motion.div
                style={{ left: orbLeft, top: orbTop }}
                className="pointer-events-none absolute z-30 w-[152px] h-[152px] rounded-full border border-white/40 shadow-[0_0_32px_rgba(255,90,54,0.28),inset_0_0_24px_rgba(255,255,255,0.18)]"
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-white/80" />
              </motion.div>

              {/* Bottom Arch Floor Glow */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#08090C] via-[#08090C]/40 to-transparent z-30" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
