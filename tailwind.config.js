/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: '#FFF8F0',
        warm: '#FFF3E4',
        orange: {
          DEFAULT: '#FF6B2C',
          light: '#FF8C5A',
          pale: '#FFF0E8',
          dark: '#D94E15',
        },
        brown: {
          DEFAULT: '#2C1810',
          mid: '#6B3A2A',
          light: '#A0614A',
        },
        sage: {
          DEFAULT: '#7A9E7E',
          light: '#EEF4EE',
        },
        rose: {
          DEFAULT: '#E8737A',
          light: '#FDF0F1',
        },
        gold: {
          DEFAULT: '#F0A500',
          light: '#FEF7E8',
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.35s ease both',
        'fade-in': 'fadeIn 0.25s ease both',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.32,0.72,0,1) both',
        'spin-slow': 'spin 0.8s linear infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { transform: 'translateY(100%)' },
          to:   { transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        card: '0 2px 12px rgba(44,24,16,0.08)',
        'card-hover': '0 8px 24px rgba(44,24,16,0.14)',
        orange: '0 4px 12px rgba(255,107,44,0.35)',
        'top-bar': '0 -4px 20px rgba(44,24,16,0.08)',
      },
      borderColor: {
        DEFAULT: '#F0E0D0',
      },
    },
  },
  plugins: [],
}
