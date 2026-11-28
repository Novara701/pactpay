import type { Metadata } from 'next';
import Link from 'next/link';
import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PactPay — Pay securely, anywhere you deal',
  description: 'Escrow protection for deals made on Instagram, WhatsApp, or anywhere else buyers and sellers meet.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body className="bg-paper text-ink font-sans antialiased">
        <nav className="sticky top-0 z-20 border-b border-rule bg-paper/95 backdrop-blur-md">
          <div className="mx-auto max-w-5xl px-6">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2">
                <span className="font-display font-bold text-xl tracking-tight text-ink">PactPay</span>
                <span className="hidden sm:inline-block text-[10px] font-mono text-ink-light uppercase tracking-[0.15em]">
                  escrow
                </span>
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
