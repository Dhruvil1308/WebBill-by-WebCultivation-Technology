/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Bebas Neue', 'sans-serif'],
        body: ['Space Grotesk', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        accent: '#FFE500',
        'accent-green': '#00FF88',
        'accent-red': '#FF3B3B',
        'accent-purple': '#7C3AED',
        'accent-orange': '#FF6B00',
        brand: '#0A0A0A',
      },
    },
  },
  plugins: [],
}
