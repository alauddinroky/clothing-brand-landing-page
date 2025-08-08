// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-down': {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
        'fade-in-up-delay-200': 'fade-in-up 0.6s ease-out 0.2s forwards',
        'fade-in-up-delay-400': 'fade-in-up 0.6s ease-out 0.4s forwards',
        'fade-in-up-delay-600': 'fade-in-up 0.6s ease-out 0.6s forwards',
        'fade-in-down': 'fade-in-down 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
};