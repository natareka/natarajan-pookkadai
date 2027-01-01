/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        tamil: ['"Baloo Thambi 2"', '"Noto Sans Tamil"', 'sans-serif'],
        body: ['Poppins', '"Noto Sans Tamil"', 'sans-serif'],
      },
      colors: {
        marigold: {
          50: '#fff8ed',
          100: '#ffefd4',
          500: '#f97316',
          600: '#ea580c',
        },
        temple: {
          gold: '#f59e0b',
          maroon: '#881337',
          crimson: '#be123c',
          teal: '#0d9488',
          emerald: '#059669',
          cream: '#fffbf2',
        },
      },
    },
  },
  plugins: [],
};
