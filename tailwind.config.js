// Fit Flow — Tailwind v3 + @lynx-js/tailwind-preset (docs rspeedy/styling).
// Token semantik dipetakan ke var(--token) dari src/styles/tokens.css sehingga
// Light/Dark otomatis mengikuti class .dark di root view (DESIGN v1.0 §1–§2).
import lynxPreset from '@lynx-js/tailwind-preset';

// Leaf preset khusus token Fit Flow (presets: [] agar default Tailwind tidak bocor,
// sesuai README @lynx-js/tailwind-preset §Integration Notes).
const fitFlowTokenPreset = {
  presets: [],
  theme: {
    extend: {
      colors: {
        app: 'var(--bg-app)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        subtle: 'var(--border-subtle)',
        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        muted: 'var(--text-muted)',
        brand: {
          DEFAULT: 'var(--brand-primary)',
          hover: 'var(--brand-primary-hover)',
          surface: 'var(--brand-surface)',
          on: 'var(--brand-on-primary)',
        },
        done: {
          DEFAULT: 'var(--status-done)',
          surface: 'var(--status-done-bg)',
        },
        partial: {
          DEFAULT: 'var(--status-partial)',
          surface: 'var(--status-partial-bg)',
        },
        tint: {
          blue: 'var(--tint-blue-bg)',
          amber: 'var(--tint-amber-bg)',
        },
      },
      fontSize: {
        hero: 'var(--font-hero)',
        xl: 'var(--font-xl)',
        lg: 'var(--font-lg)',
        md: 'var(--font-md)',
        sm: 'var(--font-sm)',
        xs: 'var(--font-xs)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      spacing: {
        touch: 'var(--touch-min)',
        'touch-workout': 'var(--touch-workout)',
      },
    },
  },
};

/** @type {import('tailwindcss').Config} */
export default {
  // darkMode 'class' hanya menyediakan varian dark:*; utilitas token var(--)
  // sudah otomatis Light/Dark tanpa varian tambahan.
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  presets: [lynxPreset, fitFlowTokenPreset],
};
