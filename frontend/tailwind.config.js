/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/landing/**/*.{js,jsx,ts,tsx}'],
  important: '.landing-page',
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        planova: {
          bg: '#F8F9FC',
          navy: '#151B2B',
          muted: '#525B72',
          indigo: '#6658E8',
          indigoDark: '#5345D6',
          lavender: '#EAE7FF',
          lavenderSoft: '#F3F1FF',
          border: '#E4E7F0',
          success: '#10B981',
          successSoft: '#ECFDF5',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(21, 27, 43, 0.04), 0 8px 24px -4px rgba(21, 27, 43, 0.06)',
        dashboard: '0 24px 60px -12px rgba(21, 27, 43, 0.14), 0 0 0 1px rgba(21, 27, 43, 0.06)',
        float: '0 14px 32px -6px rgba(21, 27, 43, 0.16), 0 0 0 1px rgba(21, 27, 43, 0.06)',
      },
    },
  },
  plugins: [],
};
