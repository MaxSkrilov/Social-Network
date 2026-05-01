/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Bebas Neue'", 'sans-serif'],
        mono: ["'IBM Plex Mono'", 'monospace'],
        body: ["'Space Grotesk'", 'sans-serif'],
      },
      colors: {
        cream: '#F5F0E8',
        brand: {
          yellow: '#FFE500',
          red: '#FF3B3B',
          black: '#1A1A1A',
        }
      },
      borderRadius: { none: '0px' },
      boxShadow: {
        brutal: '4px 4px 0 #1A1A1A',
        'brutal-lg': '6px 6px 0 #1A1A1A',
        'brutal-xl': '8px 8px 0 #1A1A1A',
        'brutal-yellow': '4px 4px 0 #FFE500',
        'brutal-red': '4px 4px 0 #FF3B3B',
      },
    },
  },
  plugins: [],
};
