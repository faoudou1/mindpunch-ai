/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'lab-bg': '#0B0F19',
        'lab-panel': '#12192B',
        'lab-panel-light': '#19223B',
        'villain-red': '#FF3B5C',
        'composure-cyan': '#00E5FF',
        'referee-amber': '#FFB800',
        'lab-green': '#22E58B',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Noto Sans SC"', '"Noto Sans HK"', 'sans-serif'],
        sans: ['"Noto Sans SC"', '"Noto Sans HK"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'neon-red': '0 0 24px rgba(255, 59, 92, 0.35)',
        'neon-cyan': '0 0 24px rgba(0, 229, 255, 0.35)',
        'neon-amber': '0 0 20px rgba(255, 184, 0, 0.32)',
      },
      keyframes: {
        'hit-shake': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '15%': { transform: 'translate3d(-10px, 2px, 0) rotate(-2deg)' },
          '30%': { transform: 'translate3d(10px, -2px, 0) rotate(2deg)' },
          '45%': { transform: 'translate3d(-8px, -1px, 0) rotate(-1.5deg)' },
          '60%': { transform: 'translate3d(7px, 2px, 0) rotate(1deg)' },
          '75%': { transform: 'translate3d(-4px, 0, 0) rotate(-0.5deg)' },
        },
        'hit-flash': {
          '0%': { opacity: '0.85' },
          '100%': { opacity: '0' },
        },
        'screen-shake': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '12%': { transform: 'translate3d(-7px, 3px, 0)' },
          '26%': { transform: 'translate3d(7px, -3px, 0)' },
          '42%': { transform: 'translate3d(-5px, -2px, 0)' },
          '58%': { transform: 'translate3d(5px, 2px, 0)' },
          '76%': { transform: 'translate3d(-2px, 1px, 0)' },
        },
        'shock-stagger': {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)' },
          '16%': { transform: 'translate3d(-12px, -6px, 0) scale(1.04) rotate(-4deg)' },
          '32%': { transform: 'translate3d(11px, 4px, 0) scale(0.97) rotate(3.2deg)' },
          '48%': { transform: 'translate3d(-7px, -2px, 0) scale(1.02) rotate(-2deg)' },
          '68%': { transform: 'translate3d(4px, 2px, 0) scale(0.99) rotate(1deg)' },
          '100%': { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)' },
        },
        'shock-white-flash': {
          '0%': { opacity: '0.96' },
          '30%': { opacity: '0.68' },
          '100%': { opacity: '0' },
        },
        'float-up': {
          '0%': { opacity: '0', transform: 'translate3d(-50%, 16px, 0) scale(0.75)' },
          '18%': { opacity: '1', transform: 'translate3d(-50%, -4px, 0) scale(1.18)' },
          '100%': { opacity: '0', transform: 'translate3d(-50%, -74px, 0) scale(0.95)' },
        },
        'danmaku-slide': {
          '0%': { transform: 'translate3d(110%, 0, 0)', opacity: '0' },
          '8%': { opacity: '1' },
          '88%': { opacity: '1' },
          '100%': { transform: 'translate3d(-120%, 0, 0)', opacity: '0' },
        },
        'breath': {
          '0%, 100%': { transform: 'translateY(0px) scale(1)' },
          '50%': { transform: 'translateY(-4px) scale(1.012)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translate3d(0, 14px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
      },
      animation: {
        'hit-shake': 'hit-shake 0.48s cubic-bezier(0.36, 0.07, 0.19, 0.97)',
        'hit-flash': 'hit-flash 0.42s ease-out forwards',
        'screen-shake': 'screen-shake 0.38s cubic-bezier(0.36, 0.07, 0.19, 0.97)',
        'shock-stagger': 'shock-stagger 0.48s cubic-bezier(0.22, 1, 0.36, 1)',
        'shock-white-flash': 'shock-white-flash 0.3s ease-out forwards',
        'float-up': 'float-up 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'danmaku-slide': 'danmaku-slide 4.8s linear forwards',
        'breath': 'breath 3.6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.4s ease-out forwards',
      },
    },
  },
  plugins: [],
};
