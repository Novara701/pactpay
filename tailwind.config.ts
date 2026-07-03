import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#162032',
          light: '#5B6472',
        },
        paper: {
          DEFAULT: '#EEF1EE',
          dim: '#E2E6E0',
        },
        seal: {
          DEFAULT: '#1F6F50',
          dark: '#15573E',
        },
        brass: {
          DEFAULT: '#B8862B',
          dark: '#8F6620',
        },
        rule: '#CBD0C6',
        rust: '#A43A2E',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        sans: ['var(--font-plex-sans)', 'sans-serif'],
        mono: ['var(--font-plex-mono)', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
      },
    },
  },
  plugins: [],
};

export default config;
