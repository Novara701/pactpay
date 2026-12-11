import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#F5F4F0', // warm alabaster — primary text on dark canvas
          light: '#949BA8',   // cool slate gray — secondary text
          muted: '#5F6673',   // subtle muted captions
        },
        paper: {
          DEFAULT: '#08090C', // deep obsidian canvas
          dim: '#0E1016',     // elevated dark band
        },
        vault: {
          DEFAULT: '#101218', // primary dark card surface
          elevated: '#161922', // elevated modal/card surface
        },
        brass: {
          DEFAULT: '#FF5A36', // warm terracotta-ember — primary signature accent
          dark: '#E04320',    // hover ember
          light: 'rgba(255, 90, 54, 0.14)',
        },
        seal: {
          DEFAULT: '#10B981', // emerald — escrow secured / verified
          dark: '#059669',
          light: 'rgba(16, 185, 129, 0.14)',
        },
        azure: {
          DEFAULT: '#38BDF8', // cool slate-cyan — architectural rim-light
          light: 'rgba(56, 189, 248, 0.12)',
        },
        rule: {
          DEFAULT: 'rgba(255, 255, 255, 0.08)',
          strong: 'rgba(255, 255, 255, 0.16)',
        },
        rust: '#F87171',
        rustLight: 'rgba(239, 68, 68, 0.14)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
        '3xl': '28px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.4)',
        DEFAULT: '0 4px 12px -2px rgb(0 0 0 / 0.5)',
        md: '0 10px 24px -4px rgb(0 0 0 / 0.6)',
        lg: '0 20px 40px -8px rgb(0 0 0 / 0.7)',
        card: '0 24px 48px -12px rgb(0 0 0 / 0.75), inset 0 1px 0 0 rgba(255,255,255,0.06)',
        glow: '0 0 36px rgba(16, 185, 129, 0.18)',
        ember: '0 0 36px rgba(255, 90, 54, 0.25)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
