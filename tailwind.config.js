/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF6EE',
          200: '#F3ECDD',
          300: '#E9DFC9',
        },
        ink: {
          500: '#5A5651',
          600: '#3E3B37',
          700: '#2E2C29',
          800: '#201F1C',
          900: '#161513',
        },
        coral: {
          50: '#FFF1EC',
          100: '#FFE1D6',
          200: '#FFC2AC',
          300: '#FF9B77',
          400: '#FF7A50',
          500: '#FF5A3C',
          600: '#F03E1E',
          700: '#C82F13',
          800: '#9C2610',
        },
        mango: {
          100: '#FFF3D6',
          200: '#FFE7AD',
          300: '#FFD878',
          400: '#FCC438',
          500: '#EAB308',
        },
        peacock: {
          100: '#D2F4EE',
          200: '#A5E8DC',
          300: '#6FD5C4',
          400: '#2FA795',
          500: '#1D7A6C',
          600: '#155C52',
          700: '#0F453D',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-2xl': ['clamp(3.25rem, 9vw, 8.5rem)', { lineHeight: '0.95', letterSpacing: '-0.035em' }],
        'display-xl': ['clamp(3rem, 7.5vw, 6.5rem)', { lineHeight: '1.0', letterSpacing: '-0.03em' }],
        'display-lg': ['clamp(2.25rem, 5vw, 4.25rem)', { lineHeight: '1.06', letterSpacing: '-0.02em' }],
        'display-md': ['clamp(1.875rem, 3.5vw, 3rem)', { lineHeight: '1.12', letterSpacing: '-0.01em' }],
      },
      boxShadow: {
        soft: '0 2px 20px -4px rgba(22, 21, 19, 0.08)',
        lifted: '0 20px 45px -18px rgba(22, 21, 19, 0.28)',
        card: '0 1px 2px rgba(22,21,19,0.05), 0 12px 32px -12px rgba(22,21,19,0.14)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'listen-bar': {
          '0%, 100%': { transform: 'scaleY(0.25)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'drift': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
          '50%': { transform: 'translate(6px, -10px) rotate(2deg)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        drift: 'drift 9s ease-in-out infinite',
        'listen-bar': 'listen-bar 1s ease-in-out infinite',
        marquee: 'marquee 38s linear infinite',
        'spin-slow': 'spin-slow 22s linear infinite',
      },
      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
        cinema: 'cubic-bezier(0.76, 0, 0.24, 1)',
      },
    },
  },
  plugins: [],
};
