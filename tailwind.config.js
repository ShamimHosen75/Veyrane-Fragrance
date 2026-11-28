/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#13110F',
        bronze: { DEFAULT: '#26211D', border: '#3E352B' },
        champagne: '#C6A477',
        gold: '#E4C8A0',
        ivory: '#F5EEE5',
        burgundy: '#542A38',
        taupe: '#B5A89A',
        whatsapp: '#25D366',
      },
      fontFamily: {
        // Headlines: high-contrast Didone serif with a strong bold and a sculpted italic.
        display: ['"Playfair Display Variable"', '"Playfair Display"', 'Didot', 'Georgia', 'serif'],
        // Italic accents inside headlines (gold words, taglines).
        editorial: ['"Playfair Display Variable"', '"Playfair Display"', 'Didot', 'Georgia', 'serif'],
        // Brand capitals: Roman inscriptional caps for the wordmark-style giant product names.
        brand: ['"Cinzel Variable"', 'Cinzel', 'Trajan Pro', 'Georgia', 'serif'],
        // Body & UI: geometric sans with a fashion-house feel.
        sans: ['"Jost Variable"', 'Jost', 'Futura', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { luxe: '0.32em', wide2: '0.18em' },
      transitionTimingFunction: { luxe: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
