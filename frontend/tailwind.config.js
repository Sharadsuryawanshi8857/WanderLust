/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FDF4F0',
          100: '#FAE5DC',
          200: '#F4C7B5',
          300: '#EBA285',
          400: '#DF7A54',
          500: '#C85A32',
          600: '#B04824',
          700: '#8F381B',
          800: '#722E18',
          900: '#5C2716',
        },
        pine: {
          50: '#F2F6F6',
          100: '#DCE6E7',
          200: '#B8CED0',
          500: '#2E5256',
          700: '#1F3A3D',
          900: '#132426',
        },
        sand: {
          50: '#FAF8F5',
          100: '#F3EFE8',
          200: '#E7E0D5',
          300: '#D4C9B8',
          400: '#B3A796',
          500: '#8A8175',
          700: '#544E46',
          800: '#332F2A',
          900: '#1C1917',
        },
        status: {
          success: '#2E6F40',
          warning: '#C27D1A',
          danger: '#B83B3B',
          info: '#2B5B84',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px -2px rgba(28, 25, 23, 0.06), 0 1px 3px 0 rgba(28, 25, 23, 0.04)',
        'card-hover':
          '0 14px 30px -8px rgba(28, 25, 23, 0.12), 0 4px 10px -2px rgba(28, 25, 23, 0.05)',
        floating: '0 20px 45px -12px rgba(28, 25, 23, 0.16)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      transitionTimingFunction: {
        gentle: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
