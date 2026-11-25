/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        sans: ['Inter', 'Manrope', 'sans-serif'],
      },
      colors: {
        midnight: '#070812',
        surface: '#101224',
        violetGlow: '#7C3AED',
        lavender: '#C4B5FD',
        spotlight: '#FBBF24',
      },
    },
  },
  plugins: [],
};
