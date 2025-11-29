/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primaryStrong: '#0D1B2A',
        primaryAccent: '#1A73E8',
        textPrimary: '#E5EAF0',
        cardBackground: '#1F2937',
        gainGreen: '#00C853',
        lossRed: '#E53935',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

