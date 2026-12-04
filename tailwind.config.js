/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'], display: ['Fraunces', 'Georgia', 'serif'] },
      colors: {
        cream: '#FAF7F2', ink: '#2B2622',
        sage: { 50: '#F1F5F0', 100: '#E1EAE0', 200: '#C3D5C1', 400: '#8BAA88', 500: '#6B8F68', 600: '#557653', 700: '#435D42', 900: '#26382A' },
        rose: { 50: '#FDF3F1', 100: '#FAE3DE', 200: '#F3C4BA', 400: '#E08F7F', 500: '#CF705E', 600: '#B85644', 700: '#954234' },
        gold: { 100: '#F8EDD2', 400: '#D9B25B', 500: '#C39A3E' },
      },
      boxShadow: { soft: '0 1px 2px rgba(60,40,30,.04), 0 8px 24px -8px rgba(60,40,30,.10)', glow: '0 10px 40px -10px rgba(207,112,94,.45)' },
      keyframes: { rise: { '0%': { opacity: 0, transform: 'translateY(10px)' }, '100%': { opacity: 1, transform: 'none' } }, floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } } },
      animation: { rise: 'rise .5s ease both', floaty: 'floaty 5s ease-in-out infinite' },
    },
  },
  plugins: [],
}
