import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './sections/**/*.{js,ts,jsx,tsx}',
    './layouts/**/*.{js,ts,jsx,tsx}',
    './lib/**/*.{js,ts,jsx,tsx}',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#edf5fb',
          100: '#d8e6f7',
          200: '#b7d2ef',
          300: '#88b5e3',
          400: '#5e8fd7',
          500: '#3f75c5',
          600: '#1e5fa8',
          700: '#15487a',
          800: '#113859',
          900: '#0d2b44',
        },
        brandSoft: '#76C7B7',
        accent: '#F4A261',
        surface: '#F6F4EF',
        background: '#FFFFFF',
        muted: '#E8F6F4',
        text: '#333333',
        secondaryText: '#666666',
        border: '#D6DDE6',
      },
      boxShadow: {
        soft: '0 10px 30px rgba(30, 95, 168, 0.08)',
      },
      borderRadius: {
        xl: '1.25rem',
        '2xl': '1.75rem',
        '3xl': '2rem',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        calm: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        250: '250ms',
      },
    },
  },
  plugins: [],
};

export default config;
