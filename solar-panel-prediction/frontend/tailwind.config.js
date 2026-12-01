/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF4EF',
          100: '#E4ECE4',
          500: '#7FA68A',
          600: '#234B38',
          700: '#1B3D2E',
        },
        ink: '#24312B',
        solar: '#E5B95C',
      },
      fontFamily: {
        heading: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 24px rgba(35, 75, 56, 0.06)',
      },
    },
  },
  plugins: [],
};
