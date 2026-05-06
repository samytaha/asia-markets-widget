import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // Trading-desk dark palette
        bg:    { DEFAULT: '#0b0d10', soft: '#11151a', card: '#161b21' },
        line:  { DEFAULT: '#22272e', soft: '#1a1f25' },
        text:  { DEFAULT: '#d6dbe1', dim: '#8a93a0', mute: '#5b6470' },
        // Phase palette — WCAG AA on bg, no red.
        phase: {
          preopen:  '#3b6fb8', // muted blue
          opening:  '#1e4a8a', // darker blue accent
          live:     '#2ea36a', // continuous green
          lunch:    '#c89a3a', // amber
          closing:  '#d97a2c', // orange
          tal:      '#8a5cd1', // purple
          closed:   '#2d343c', // neutral grey
          holiday:  '#3a3f48', // base for striped overlay
        },
        accent: { now: '#22d3ee' }, // cyan for now-line
      },
      fontSize: {
        xxs: ['10px', '12px'],
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
