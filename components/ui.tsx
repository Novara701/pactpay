'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Card — architectural dark vault surface                           */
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
  const base =
    'rounded-2xl border border-rule backdrop-blur-sm transition-all duration-300 ease-smooth';
  const variants: Record<string, string> = {
    default: 'bg-vault/95 shadow-sm',
    outline: 'bg-paper-dim/90 border-rule-strong',
    elevated:
      'bg-gradient-to-b from-vault-elevated/95 to-vault/98 border-rule-strong shadow-card',
    ghost: 'bg-white/[0.02] border-transparent',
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
      className={cn('flex flex-col space-y-1.5 pb-5', className)}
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
        'text-xl sm:text-2xl font-semibold tracking-tight text-ink',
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
      className={cn('text-sm text-ink-light leading-relaxed', className)}
      {...props}
    />
  );
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}
export function CardContent({ className, ...props }: CardContentProps) {
  return <div className={cn('pb-6 pt-0', className)} {...props} />;
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}
export function CardFooter({ className, ...props }: CardFooterProps) {
  return (
    <div
      className={cn(
        'flex items-center pt-5 pb-0 border-t border-rule',
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Button — primary ember, crisp ink, outline, ghost, danger, seal   */
/* ------------------------------------------------------------------ */
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'light' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
  asChild?: boolean;
}

const buttonVariants: Record<string, string> = {
  primary:
    'bg-gradient-to-r from-[#FF5A36] to-[#FF3D5A] text-white font-medium rounded-xl hover:brightness-110 shadow-ember focus:outline-none transition-all duration-200 ease-smooth active:scale-[0.98]',
  light:
    'bg-ink text-paper font-medium rounded-xl hover:bg-white focus:outline-none transition-all duration-200 ease-smooth active:scale-[0.98]',
  outline:
    'border border-rule-strong bg-white/[0.03] text-ink font-medium rounded-xl hover:bg-white/[0.08] hover:border-white/25 focus:outline-none transition-all duration-200 ease-smooth active:scale-[0.98]',
  ghost:
    'bg-transparent text-ink-light font-medium rounded-xl hover:bg-white/[0.06] hover:text-ink focus:outline-none transition-all duration-200 ease-smooth active:scale-[0.98]',
  danger:
    'border border-rust/40 bg-rustLight text-rust font-medium rounded-xl hover:bg-rust/20 focus:outline-none transition-all duration-200 ease-smooth active:scale-[0.98]',
  success:
    'bg-seal text-paper font-semibold rounded-xl hover:bg-emerald-400 shadow-glow focus:outline-none transition-all duration-200 ease-smooth active:scale-[0.98]',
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
        'inline-flex items-center justify-center gap-2 disabled:opacity-45 disabled:pointer-events-none cursor-pointer',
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
/*  Input / Textarea / Select                                         */
/* ------------------------------------------------------------------ */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}
export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
        className
      )}
      {...props}
    />
  );
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  className?: string;
}
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'flex w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-3 text-sm text-ink placeholder:text-ink-light/50 focus:border-brass focus:ring-1 focus:ring-brass/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
        className
      )}
      {...props}
    />
  );
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  className?: string;
}
export function Select({ className, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        'flex h-11 w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-ink focus:border-brass focus:ring-1 focus:ring-brass/40 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200',
        className
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Badge — dark-surface status indicators                            */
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
  const base =
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-mono uppercase tracking-wider transition-colors';
  const variants: Record<string, string> = {
    default: 'border-white/12 text-ink-light bg-white/[0.04]',
    secondary: 'border-white/10 text-ink-light bg-paper-dim',
    success: 'border-seal/35 text-emerald-300 bg-seal-light',
    warning: 'border-brass/35 text-orange-300 bg-brass-light',
    destructive: 'border-rust/35 text-red-300 bg-rustLight',
  };
  return (
    <span className={cn(base, variants[variant], className)} {...props}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Seal — PactPay luminous dark-vault cryptographic stamp            */
/* ------------------------------------------------------------------ */
type SealTone = 'seal' | 'brass' | 'rust';

type SealProps = {
  label: string;
  sublabel?: string;
  tone?: SealTone;
  size?: number;
  className?: string;
};

const TONES: Record<
  SealTone,
  { ring: string; text: string; bg: string; glow: string }
> = {
  seal: {
    ring: '#10B981',
    text: '#6EE7B7',
    bg: 'rgba(16, 185, 129, 0.10)',
    glow: 'rgba(16, 185, 129, 0.25)',
  },
  brass: {
    ring: '#FF5A36',
    text: '#FFA38C',
    bg: 'rgba(255, 90, 54, 0.10)',
    glow: 'rgba(255, 90, 54, 0.25)',
  },
  rust: {
    ring: '#EF4444',
    text: '#FCA5A5',
    bg: 'rgba(239, 68, 68, 0.10)',
    glow: 'rgba(239, 68, 68, 0.25)',
  },
};

export function Seal({
  label,
  sublabel,
  tone = 'seal',
  size = 148,
  className = '',
}: SealProps) {
  const c = TONES[tone];
  const uid = React.useId().replace(/:/g, '');
  const id = `${label.replace(/\s+/g, '-').toLowerCase()}-${uid}`;

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <div
        className="absolute inset-2 rounded-full blur-2xl pointer-events-none"
        style={{ background: c.glow }}
      />
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className="relative"
        style={{ transform: 'rotate(-3deg)' }}
        role="img"
        aria-label={`${label}${sublabel ? ', ' + sublabel : ''}`}
      >
        <defs>
          <path
            id={`circle-${id}`}
            d="M 100,100 m -76,0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
          />
        </defs>

        <circle cx="100" cy="100" r="94" fill={c.bg} />
        <circle
          cx="100"
          cy="100"
          r="90"
          fill="none"
          stroke={c.ring}
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        <circle
          cx="100"
          cy="100"
          r="82"
          fill="none"
          stroke={c.ring}
          strokeWidth="1"
          strokeDasharray="2 5"
          className="animate-spin-slow origin-center"
        />

        <text
          fontSize="10"
          letterSpacing="3.4"
          fill={c.text}
          fontFamily="ui-monospace, monospace"
          fontWeight={500}
        >
          <textPath href={`#circle-${id}`} startOffset="50%" textAnchor="middle">
            PACTPAY · SOLANA ESCROW VAULT
          </textPath>
        </text>

        <text
          x="100"
          y={sublabel ? 95 : 105}
          textAnchor="middle"
          fontFamily="var(--font-display), Georgia, serif"
          fontWeight={600}
          fontStyle="italic"
          fontSize="20"
          fill="#F5F4F0"
        >
          {label}
        </text>
        {sublabel && (
          <text
            x="100"
            y="116"
            textAnchor="middle"
            fontFamily="var(--font-sans), sans-serif"
            fontSize="10.5"
            fill={c.text}
            opacity={0.9}
          >
            {sublabel.length > 22 ? `${sublabel.slice(0, 21)}…` : sublabel}
          </text>
        )}
      </svg>
    </div>
  );
}
