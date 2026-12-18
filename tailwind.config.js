/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F2EDE4',
          dark: '#E2DBD0',
          card: '#FFFDF9',
        },
        ink: {
          DEFAULT: '#141414',
          muted: '#4A4A4A',
        },
        acid: {
          yellow: '#E6FF00',
          pink: '#FF2A85',
          cyan: '#00F0FF',
          lime: '#22FF88',
          purple: '#9D00FF',
          orange: '#FF5400',
        },
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px #141414',
        'brutal': '4px 4px 0px #141414',
        'brutal-md': '6px 6px 0px #141414',
        'brutal-lg': '8px 8px 0px #141414',
        'brutal-xl': '12px 12px 0px #141414',
        'brutal-white': '4px 4px 0px #FFFFFF',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'Impact', 'Trebuchet MS', 'sans-serif'],
        mono: ['Space Mono', 'Courier New', 'monospace'],
        display: ['Syne', 'Impact', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        marker: ['Permanent Marker', 'Caveat', 'cursive'],
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseSuspense: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.85' },
        },
        stamp: {
          '0%': { transform: 'scale(2.5) rotate(-15deg)', opacity: '0' },
          '70%': { transform: 'scale(0.95) rotate(-4deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(-6deg)', opacity: '1' },
        },
        drumroll: {
          '0%': { transform: 'translate(1px, 1px) rotate(0deg)' },
          '10%': { transform: 'translate(-1px, -2px) rotate(-1deg)' },
          '20%': { transform: 'translate(-3px, 0px) rotate(1deg)' },
          '30%': { transform: 'translate(3px, 2px) rotate(0deg)' },
          '40%': { transform: 'translate(1px, -1px) rotate(1deg)' },
          '50%': { transform: 'translate(-1px, 2px) rotate(-1deg)' },
          '60%': { transform: 'translate(-3px, 1px) rotate(0deg)' },
          '70%': { transform: 'translate(3px, 1px) rotate(-1deg)' },
          '80%': { transform: 'translate(-1px, -1px) rotate(1deg)' },
          '90%': { transform: 'translate(1px, 2px) rotate(0deg)' },
          '100%': { transform: 'translate(1px, -2px) rotate(-1deg)' },
        },
      },
      animation: {
        wiggle: 'wiggle 1.5s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite',
        suspense: 'pulseSuspense 0.6s ease-in-out infinite',
        stamp: 'stamp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
        drumroll: 'drumroll 0.2s linear infinite',
      },
    },
  },
  plugins: [],
}
