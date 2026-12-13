/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#2B1A12',
          800: '#3E2618',
          600: '#5C4436',
          400: '#8C7565',
        },
        paper: '#FBF2E7',
        sand: '#F4E5D1',
        line: '#E8D6BF',
        accent: {
          DEFAULT: '#A64B2A',
          dark: '#83371D',
          soft: '#F8DFCB',
        },
        clay: {
          DEFAULT: '#9B3B2A',
          soft: '#F7DCD4',
        },
        ambercare: {
          DEFAULT: '#8A5B12',
          soft: '#FBF1DE',
        },
        grape: {
          DEFAULT: '#5B21D8',
          soft: '#EDE4FD',
        },
        leaf: {
          DEFAULT: '#2F7D46',
          soft: '#E2F1E4',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'Times New Roman', 'serif'],
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        content: '1180px',
      },
      borderRadius: {
        DEFAULT: '12px',
        sm: '9999px',
        lg: '22px',
        xl: '32px',
      },
      boxShadow: {
        soft: '0 2px 8px rgba(92, 68, 54, 0.06)',
        card: '0 10px 30px -18px rgba(92, 68, 54, 0.45)',
      },
    },
  },
  plugins: [],
};
