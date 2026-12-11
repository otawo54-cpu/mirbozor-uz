/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: 'rgb(var(--theme-ink) / <alpha-value>)',
          900: 'rgb(var(--theme-deep) / <alpha-value>)',
          800: 'rgb(var(--theme-panel) / <alpha-value>)',
          700: 'rgb(var(--theme-panel-light) / <alpha-value>)',
          600: 'rgb(var(--theme-raised) / <alpha-value>)',
        },
        teal: {
          500: 'rgb(var(--theme-teal-dark) / <alpha-value>)',
          400: 'rgb(var(--theme-teal) / <alpha-value>)',
          300: 'rgb(var(--theme-teal-light) / <alpha-value>)',
          200: 'rgb(var(--theme-mint) / <alpha-value>)',
        },
        gold: {
          500: 'rgb(var(--theme-gold-dark) / <alpha-value>)',
          400: 'rgb(var(--theme-gold) / <alpha-value>)',
          300: 'rgb(var(--theme-gold-light) / <alpha-value>)',
          200: 'rgb(var(--theme-gold-pale) / <alpha-value>)',
          100: 'rgb(var(--theme-cream) / <alpha-value>)',
        },
        slate: {
          100: 'rgb(var(--theme-cream) / <alpha-value>)',
          200: '#eee5d5',
          300: '#e3d8c4',
          400: '#d4cbb9',
          500: '#c4baa6',
          600: '#b4aa95',
          700: '#a99d86',
        },
        market: {
          sand: '#E8D9B5',
          wood: '#7A5A3A',
          stone: '#3A4048',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        glass: '0 24px 60px -24px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255,255,255,0.06)',
        gold: '0 0 0 1px rgba(212,175,106,0.35), 0 12px 40px -12px rgba(201,162,39,0.35)',
      },
      backgroundImage: {
        'menu-radial':
          'radial-gradient(ellipse at 12% 3%, rgb(var(--theme-teal) / .15), transparent 48%), radial-gradient(ellipse at 91% 81%, rgb(var(--theme-gold) / .12), transparent 57%)',
        'gold-line': 'linear-gradient(90deg, transparent, rgb(var(--theme-gold) / .65), transparent)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'pulse-soft': 'pulse-soft 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
