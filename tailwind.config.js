/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: '#0A0A0F',
          surface: '#12121A',
          border: '#1E1E2E',
          muted: '#6B7280',
        },
        neon: {
          green: '#00FF88',
          red: '#FF3355',
          cyan: '#00D4FF',
          yellow: '#FFD700',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'],
        data: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'flash-green': 'flashGreen 0.5s ease-in-out 3',
        'flash-red': 'flashRed 0.5s ease-in-out 3',
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
      },
      keyframes: {
        flashGreen: {
          '0%, 100%': { backgroundColor: 'transparent' },
          '50%': { backgroundColor: 'rgba(0, 255, 136, 0.15)' },
        },
        flashRed: {
          '0%, 100%': { backgroundColor: 'transparent' },
          '50%': { backgroundColor: 'rgba(255, 51, 85, 0.15)' },
        },
        pulseNeon: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
