'use client';

import { motion } from 'framer-motion';
import { ShieldCheck, Package, Truck, MapPin, Check } from 'lucide-react';
import { TIMELINE_STEPS, stepIndex, type OrderStatus } from '@/lib/status';

const STEP_ICONS = [ShieldCheck, Package, Truck, MapPin];

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const current = stepIndex(status);

  return (
    <ol className="space-y-0">
      {TIMELINE_STEPS.map((step, i) => {
        const stepIdx = stepIndex(step.status);
        const done = current > stepIdx || (current === stepIdx && step.status === 'DELIVERED');
        const active = current === stepIdx;
        const reached = current >= stepIdx;
        const Icon = STEP_ICONS[i] ?? ShieldCheck;

        return (
          <motion.li
            key={step.status}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: i * 0.06 }}
            className="flex items-start gap-4 py-4 ledger-rule first:border-t-0 last:border-b-0 relative"
          >
            <div className="flex flex-col items-center pt-0.5">
              <span
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border text-xs font-mono transition-all ${
                  active
                    ? 'border-brass bg-brass/15 text-brass shadow-ember'
                    : reached
                    ? 'border-seal bg-seal text-paper shadow-glow'
                    : 'border-white/12 text-ink-muted bg-white/[0.03]'
                }`}
              >
                {active && (
                  <span className="absolute inset-0 rounded-full border border-brass animate-ping opacity-40" />
                )}
                {done && !active ? (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </span>
              {i < TIMELINE_STEPS.length - 1 && (
                <span
                  className={`mx-auto mt-1.5 h-8 w-0.5 rounded-full transition-colors ${
                    current > stepIdx ? 'bg-seal' : active ? 'bg-brass/60' : 'bg-white/10'
                  }`}
                />
              )}
            </div>
            <div className="flex-1 pt-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`font-medium text-sm sm:text-base ${
                    reached ? 'text-ink' : 'text-ink-muted'
                  }`}
                >
                  {step.label}
                </p>
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {active ? (
                    <span className="text-brass">Current</span>
                  ) : reached ? (
                    <span className="text-seal">Complete</span>
                  ) : (
                    <span className="text-ink-muted">Pending</span>
                  )}
                </span>
              </div>
              {active && (
                <p className="text-xs text-ink-light mt-1">
                  This is the active stage of your escrow order.
                </p>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
