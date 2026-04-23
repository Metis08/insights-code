/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090b',
        card: '#18181b',
        primary: '#a855f7',
        'primary-hover': '#9333ea',
        border: '#27272a',
      }
    },
  },
  plugins: [],
}
