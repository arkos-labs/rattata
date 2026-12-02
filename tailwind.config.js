/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#F9F8F5',
        obsidian: '#111111',
        brass: '#B8975A',
        ink: '#141413',
        taupe: '#6E6A63',
        hairline: 'rgba(20, 20, 19, 0.12)',
        'hairline-light': 'rgba(249, 248, 245, 0.14)',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Jost"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.22em',
        monogram: '0.28em',
      },
      transitionTimingFunction: {
        architectural: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

