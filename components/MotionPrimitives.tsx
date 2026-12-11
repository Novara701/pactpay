'use client';

import React, { useRef } from 'react';
import {
  motion,
  MotionConfig,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 20,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = '',
  staggerDelay = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Signature diagonal arrow micro-interaction:
 * on parent `.group` hover, primary arrow glides top-right and secondary enters from bottom-left.
 */
export function ArrowDiagonal({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span className={`relative inline-flex overflow-hidden items-center justify-center ${className}`}>
      <ArrowUpRight className="w-full h-full transition-transform duration-300 ease-smooth group-hover:translate-x-full group-hover:-translate-y-full" />
      <ArrowUpRight className="w-full h-full absolute -translate-x-full translate-y-full transition-transform duration-300 ease-smooth group-hover:translate-x-0 group-hover:translate-y-0" />
    </span>
  );
}

type WordSegment = {
  text: string;
  accent?: 'ember' | 'seal' | 'italic';
};

function ScrollWord({
  segment,
  progress,
  range,
}: {
  segment: WordSegment;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  const filter = useTransform(progress, range, ['blur(2px)', 'blur(0px)']);
  const y = useTransform(progress, range, [6, 0]);

  const accentClass =
    segment.accent === 'ember'
      ? 'font-display italic font-normal text-brass'
      : segment.accent === 'seal'
      ? 'font-display italic font-normal text-seal'
      : segment.accent === 'italic'
      ? 'font-display italic font-normal text-ink'
      : 'text-ink';

  return (
    <motion.span
      style={{ opacity, filter, y }}
      className={`inline-block mr-[0.26em] will-change-transform ${accentClass}`}
    >
      {segment.text}
    </motion.span>
  );
}

export function ScrollStatement({
  segments,
  eyebrow,
}: {
  segments: WordSegment[];
  eyebrow?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'center 0.42'],
  });

  return (
    <section ref={containerRef} className="relative py-24 sm:py-36">
      <div className="mx-auto max-w-5xl px-6 text-center">
        {eyebrow && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-mono text-[11px] tracking-[0.24em] text-brass uppercase mb-8"
          >
            {eyebrow}
          </motion.p>
        )}
        <h2 className="text-3xl sm:text-5xl md:text-[3.4rem] font-semibold tracking-tight leading-[1.18] max-w-4xl mx-auto">
          {segments.map((seg, i) => {
            const start = i / segments.length;
            const end = Math.min(1, start + 1.6 / segments.length);
            return (
              <ScrollWord
                key={`${seg.text}-${i}`}
                segment={seg}
                progress={scrollYProgress}
                range={[start, end]}
              />
            );
          })}
        </h2>
      </div>
    </section>
  );
}
