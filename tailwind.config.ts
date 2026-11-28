import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0B1120', // deep navy — primary dark surfaces & text
          light: '#64748B',   // slate-500 secondary text
        },
        paper: {
          DEFAULT: '#F8FAFC', // slate-50 — clean background
          dim: '#F1F5F9',     // slate-100 — subtle surface
        },
        vault: {
          DEFAULT: '#FFFFFF', // pure white card surface
        },
        seal: {
          DEFAULT: '#059669', // emerald-600 — secured / success
          dark: '#047857',    // emerald-700
          light: '#D1FAE5',   // emerald-100 — subtle bg
        },
        brass: {
          DEFAULT: '#D97706', // amber-600 — primary brand / gold
          dark: '#B45309',    // amber-800
          light: '#FEF3C7',   // amber-100 — subtle bg
        },
        rule: '#E2E8F0',      // slate-200 — borders
        rust: '#DC2626',      // red-600 — danger / dispute
        rustLight: '#FEE2E2', // red-100 — subtle danger bg
        slate: '#1E293B',     // slate-800 — dark card surface
        blue: '#1E3A8A',      // blue-900 — deep brand accent
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        sans: ['var(--font-plex-sans)', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
        '3xl': '32px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        DEFAULT:
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        card: '0 20px 25px -5px rgb(0 0 0 / 0.06), 0 8px 10px -6px rgb(0 0 0 / 0.06)',
        glow: '0 0 40px rgb(5 150 105 / 0.10)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
