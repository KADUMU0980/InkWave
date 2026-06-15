/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './hooks/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        accent: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        dark: {
          bg:   '#0f172a',
          card: '#1e293b',
          border: '#334155',
        },
      },
      fontFamily: {
        heading: ['Inter', 'sans-serif'],
        body:    ['Lato', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft:  '0 2px 15px -3px rgba(0,0,0,0.07), 0 10px 20px -2px rgba(0,0,0,0.04)',
        glow:  '0 0 20px rgba(99,102,241,0.35)',
        card:  '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
        'card-hover': '0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
      },
      animation: {
        shimmer:  'shimmer 2s infinite',
        'fade-in':'fadeIn 0.5s ease-in-out',
        'slide-up':'slideUp 0.3s ease-out',
        ripple:   'ripple 0.6s linear',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%':   { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%':   { transform: 'translateY(10px)', opacity: 0 },
          '100%': { transform: 'translateY(0)',    opacity: 1 },
        },
        ripple: {
          '0%':   { transform: 'scale(0)', opacity: 1 },
          '100%': { transform: 'scale(4)', opacity: 0 },
        },
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: theme('colors.gray.800'),
            a: { color: theme('colors.primary.600'), '&:hover': { color: theme('colors.primary.700') } },
            'h1,h2,h3,h4': { fontFamily: theme('fontFamily.heading').join(', ') },
            code: { backgroundColor: theme('colors.gray.100'), borderRadius: '0.25rem', padding: '0.1em 0.3em' },
          },
        },
        invert: {
          css: {
            color: theme('colors.gray.100'),
            a: { color: theme('colors.primary.400') },
            code: { backgroundColor: theme('colors.dark.card') },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
