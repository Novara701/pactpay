'use client';

import { motion } from 'framer-motion';
import {
  Camera,
  MessageCircle,
  Globe,
  Store,
  Send,
  Share2,
} from 'lucide-react';
import { StaggerContainer, StaggerItem } from './MotionPrimitives';

const CHANNELS = [
  {
    name: 'Instagram',
    caption: 'DM storefront & story drops',
    icon: Camera,
  },
  {
    name: 'WhatsApp',
    caption: 'Direct chat & voice-note deals',
    icon: MessageCircle,
  },
  {
    name: 'Telegram',
    caption: 'Community & P2P channels',
    icon: Send,
  },
  {
    name: 'Facebook',
    caption: 'Marketplace & group trades',
    icon: Share2,
  },
  {
    name: 'Physical Shops',
    caption: 'Pay-on-inspection pickup',
    icon: Store,
  },
  {
    name: 'Your Website',
    caption: 'Drop-in checkout link',
    icon: Globe,
  },
];

export function ChannelGrid() {
  return (
    <section className="py-14 sm:py-20 border-y border-white/[0.07] bg-[#0A0C11]/70">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-ink-muted uppercase mb-2">
              Works wherever you already sell
            </p>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">
              Drop one escrow link into{' '}
              <em className="font-display italic font-normal text-brass">
                any conversation.
              </em>
            </h2>
          </div>
          <p className="font-mono text-xs text-ink-light">
            No store migration · Zero app download
          </p>
        </div>

        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-l border-t border-white/[0.08]">
          {CHANNELS.map((ch) => {
            const Icon = ch.icon;
            return (
              <StaggerItem key={ch.name}>
                <motion.div
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.035)' }}
                  className="group relative border-r border-b border-white/[0.08] p-5 sm:p-6 h-full transition-colors"
                >
                  {/* Crosshair corner tick */}
                  <span className="pointer-events-none absolute -top-[7px] -right-[4px] font-mono text-[10px] text-white/25 select-none">
                    +
                  </span>
                  <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-ink-light group-hover:text-brass group-hover:border-brass/40 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="font-medium text-sm text-ink mb-1">{ch.name}</p>
                  <p className="text-xs text-ink-light leading-snug">
                    {ch.caption}
                  </p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
