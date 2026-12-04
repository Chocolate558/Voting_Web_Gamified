/** 
 * @type {import('tailwindcss').Config} 
 * */

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--c-bg)',
        'bg-alt': 'var(--c-bg-alt)',
        surface: 'var(--c-surface)',
        'surface-2': 'var(--c-surface-2)',
        ink: 'var(--c-text)',
        muted: 'var(--c-text-muted)',
        line: 'var(--c-border)',
        'line-soft': 'var(--c-border-soft)',
        accent: 'var(--c-accent)',
        'accent-2': 'var(--c-accent-2)',
        'accent-3': 'var(--c-accent-3)',
        'on-accent': 'var(--c-on-accent)',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        body: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'pixel-sm': '2px 2px 0 0 var(--c-shadow)',
        pixel: '4px 4px 0 0 var(--c-shadow)',
        'pixel-lg': '6px 6px 0 0 var(--c-shadow)',
      },
    },
  },
  plugins: [],
};