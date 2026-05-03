/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        empire: {
          bg: '#07070f',
          card: '#0f0f1a',
          card2: '#14142a',
          border: '#1e1e3a',
          gold: '#f59e0b',
          'gold-light': '#fcd34d',
          green: '#10b981',
          'green-light': '#34d399',
          red: '#ef4444',
          purple: '#8b5cf6',
          blue: '#3b82f6',
          text: '#e2e8f0',
          muted: '#64748b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-gold': 'pulseGold 2s infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseGold: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(245, 158, 11, 0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(245, 158, 11, 0)' } },
      },
    },
  },
  plugins: [],
}
