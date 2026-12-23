/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fbf3f1',
          100: '#f5e4e4',
          200: '#ecc7c9',
          300: '#dc9ea3',
          400: '#c7707a',
          500: '#a83a4c',
          600: '#8e1b32',
          700: '#742029',
          800: '#5c1a22',
          900: '#45151b',
        },
        pine: {
          50: '#f2f7f3',
          100: '#ddeade',
          200: '#bdd5c1',
          300: '#92ba9b',
          400: '#619b70',
          500: '#3f8052',
          600: '#166534',
          700: '#14552d',
          800: '#12372a',
          900: '#0d2a20',
        },
        champagne: {
          50: '#fffaf0',
          100: '#f9edcf',
          200: '#f3d59b',
          300: '#e8bd67',
          400: '#d8a33f',
          500: '#b78a3c',
        },
        espresso: '#402820',
        cream: '#fbf7f1',
        charcoal: '#2a1d17',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
