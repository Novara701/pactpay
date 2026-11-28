'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Card — the core banking surface                                   */
/* ------------------------------------------------------------------ */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline' | 'elevated' | 'ghost';
  className?: string;
  children?: React.ReactNode;
}

export function Card({
  variant = 'default',
  className,
  children,
  ...props
}: CardProps) {
  const base = 'rounded-3xl border border-rule transition-shadow duration-200 smooth';
  const variants: Record<string, string> = {
    default: 'bg-vault shadow-sm',
    outline: 'bg-vault border-2',
    elevated: 'bg-vault shadow-card',
    ghost: 'bg-paper/dim border-transparent',
  };
  return (
    <div className={cn(base, variants[variant], className)} {...props}>
      {children}
    </div>
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}
export function CardHeader({ className, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn('flex flex-col space-y-1.5 pb-6', className)}
      {...props}
    />
  );
}

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  className?: string;
}
export function CardTitle({ className, ...props }: CardTitleProps) {
  return (
    <h3
      className={cn(
        'text-2xl font-display tracking-tight text-ink',
        className
      )}
      {...props}
    />
  );
}

export interface CardDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {
  className?: string;
}
export function CardDescription({
  className,
  ...props
}: CardDescriptionProps) {
  return (
    <p
      className={cn('text-sm text-ink-light', className)}
      {...props}
    />
  );
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}
export function CardContent({ className, ...props }: CardContentProps) {
  return (
    <div className={cn('pb-6 pt-0', className)} {...props} />
  );
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}
export function CardFooter({ className, ...props }: CardFooterProps) {
  return (
    <div
      className={cn('flex items-center pt-6 pb-0 border-t border-rule/60', className)}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Button — primary, outline, ghost, danger                          */
/* ------------------------------------------------------------------ */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
  asChild?: boolean;
}

const buttonVariants: Record<string, string> = {
  primary:
    'bg-brass text-vault font-medium rounded-xl px-5 py-3 hover:bg-brass-dark focus:outline-none transition-all duration-200 smooth active:scale-[0.98]',
  outline:
    'border border-rule bg-vault text-ink font-medium rounded-xl px-5 py-3 hover:bg-paper/dim focus:outline-none transition-all duration-200 smooth active:scale-[0.98]',
  ghost:
    'bg-transparent text-ink-light font-medium rounded-xl px-5 py-3 hover:bg-paper/dim focus:outline-none transition-all duration-200 smooth active:scale-[0.98]',
  danger:
    'border border-rust text-rust font-medium rounded-xl px-5 py-3 hover:bg-rustLight focus:outline-none transition-all duration-200 smooth active:scale-[0.98]',
  success:
    'bg-seal text-vault font-medium rounded-xl px-5 py-3 hover:bg-seal-dark focus:outline-none transition-all duration-200 smooth active:scale-[0.98]',
};

const buttonSizes: Record<string, string> = {
  sm: 'text-xs px-3.5 py-2',
  md: 'text-sm px-5 py-3',
  lg: 'text-base px-6 py-4',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? React.Fragment : 'button';
  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none',
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </Comp>
  );
}

/* ------------------------------------------------------------------ */
/*  Input                                                             */
/* ------------------------------------------------------------------ */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}
export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-md border border-rule bg-vault px-4 py-2 text-sm text-ink placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 smooth',
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Textarea                                                          */
/* ------------------------------------------------------------------ */
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'flex w-full rounded-md border border-rule bg-vault px-4 py-2 text-sm text-ink placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 smooth',
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Select                                                            */
/* ------------------------------------------------------------------ */
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  className?: string;
}
export function Select({ className, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        'flex h-11 w-full rounded-md border border-rule bg-vault px-4 py-2 text-sm text-ink placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 smooth appearance-none',
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Badge — status labels                                             */
/* ------------------------------------------------------------------ */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'destructive';
  className?: string;
  children?: React.ReactNode;
}
export function Badge({
  variant = 'default',
  className,
  children,
  ...props
}: BadgeProps) {
  const base = 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider transition-colors';
  const variants: Record<string, string> = {
    default: 'border-rule text-ink-light bg-vault',
    secondary: 'border-rule text-ink-light bg-paper/dim',
    success: 'border-seal-light text-seal-dark bg-seal-light',
    warning: 'border-brass-light text-brass-dark bg-brass-light',
    destructive: 'border-rustLight text-rust bg-rustLight',
  };
  return (
    <span
      className={cn(base, variants[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Seal — evolved (kept as the brand signature)                      */
/* ------------------------------------------------------------------ */
type SealTone = 'seal' | 'brass' | 'rust';

type SealProps = {
  label: string;
  sublabel?: string;
  tone?: SealTone;
  size?: number;
  className?: string;
};

const TONES: Record<SealTone, { ring: string; text: string; bg: string }> = {
  seal: { ring: '#059669', text: '#047857', bg: 'rgba(5,150,105,0.08)' },
  brass: { ring: '#D97706', text: '#B45309', bg: 'rgba(217,119,6,0.08)' },
  rust: { ring: '#DC2626', text: '#B91C1C', bg: 'rgba(220,38,38,0.08)' },
};

export function Seal({
  label,
  sublabel,
  tone = 'seal',
  size = 132,
  className = '',
}: SealProps) {
  const c = TONES[tone];
  const id = label.replace(/\s+/g, '-').toLowerCase();

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      style={{ transform: 'rotate(-3deg)' }}
      role="img"
      aria-label={`${label}${sublabel ? ', ' + sublabel : ''}`}
    >
      <defs>
        <filter id={`grain-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0" />
        </filter>
        <path id={`circle-${id}`} d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
      </defs>

      <circle cx="100" cy="100" r="92" fill={c.bg} />
      <circle cx="100" cy="100" r="86" fill="none" stroke={c.ring} strokeWidth="2.5" />
      <circle cx="100" cy="100" r="78" fill="none" stroke={c.ring} strokeWidth="1" strokeDasharray="1.5 4" />

      <text fontSize="11" letterSpacing="3" fill={c.text} fontFamily="var(--font-plex-mono)" fontWeight={500}>
        <textPath href={`#circle-${id}`} startOffset="50%" textAnchor="middle">
          PACTPAY · ESCROW PROTECTED
        </textPath>
      </text>

      <text
        x="100"
        y={sublabel ? 94 : 104}
        textAnchor="middle"
        fontFamily="var(--font-fraunces)"
        fontWeight={600}
        fontSize="20"
        fill={c.text}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x="100"
          y="114"
          textAnchor="middle"
          fontFamily="var(--font-plex-sans)"
          fontSize="10.5"
          fill={c.text}
          opacity={0.85}
        >
          {sublabel}
        </text>
      )}

      <rect x="0" y="0" width="200" height="200" filter={`url(#grain-${id})`} opacity="0.5" />
    </svg>
  );
}
