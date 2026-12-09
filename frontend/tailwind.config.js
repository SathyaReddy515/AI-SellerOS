/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--bg-background)',
        surface: 'var(--bg-surface)',
        'surface-elevated': 'var(--bg-surface-elevated)',
        border: 'var(--border-color)',
        'border-subtle': 'var(--border-subtle)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        accent: {
          DEFAULT: '#2563eb', // Royal Sapphire Blue
          hover: '#1d4ed8',
          light: '#eff6ff',
          dark: '#1e40af',
        },
        ai: {
          purple: '#2563eb', // Primary Sapphire Blue
          violet: '#1d4ed8',
          cyan: '#0284c7', // Sky Blue
          glow: 'rgba(37, 99, 235, 0.18)',
        },
        confidence: {
          high: '#10b981',
          medium: '#f59e0b',
          low: '#ef4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(37, 99, 235, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
        'elevated': '0 4px 12px -2px rgba(37, 99, 235, 0.12), 0 2px 4px -2px rgba(0, 0, 0, 0.06)',
        'glow-ai': '0 0 24px -4px rgba(37, 99, 235, 0.35)',
      },
    },
  },
  plugins: [],
}
