/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff5f5',
          100: '#fee2e7',
          200: '#fdc5cf',
          300: '#f99aab',
          400: '#f1637d',
          500: '#d83a57',
          600: '#b91c3d',
          700: '#8e1b32',
          800: '#77172b',
          900: '#621728',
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
        cream: '#faf6f0',
        charcoal: '#232019',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
