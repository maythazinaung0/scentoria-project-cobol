/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Noto Serif"', '"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Noto Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        nature: {
          cream:    '#FBF8F3',
          parchment:'#F5F0E8',
          sand:     '#E8E0D5',
          blue:     '#4A6B7C',
          sage:     '#5C7A52',
          olive:    '#4A6838',
          'olive-dark': '#3A5530',
          tan:      '#8B6B4A',
          'tan-dark':'#6B4A2A',
          dark:     '#2C3527',
          charcoal: '#4A5545',
          muted:    '#6B7565',
          subtle:   '#8A9585',
          bg:       '#FDFBF7',
          card:     '#FFFFFF',
          border:   '#D5CDBD',
        },
      },
    },
  },
  plugins: [],
};
