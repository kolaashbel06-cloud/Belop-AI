/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        belop: {
          cyan: '#00E5FF',
          blue: '#2962FF',
          violet: '#D500F9',
          dark: '#05060A',
          surfaceDark: '#0C0F19',
          light: '#FFFFFF',
          surfaceLight: '#F8FAFC',
        },
      },
      backgroundImage: {
        'belop-gradient': 'linear-gradient(135deg, #00E5FF 0%, #2962FF 52%, #D500F9 100%)',
        'belop-gradient-hover': 'linear-gradient(135deg, #26EBFF 0%, #4477FF 52%, #E033FF 100%)',
      },
    },
  },
  plugins: [],
};
