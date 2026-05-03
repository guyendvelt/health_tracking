/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        accent: '#00d4aa',
        surface: '#141414',
        line: '#2a2a2a',
        base: '#0a0a0a',
      },
    },
  },
  plugins: [],
};
