/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: { ink: '#0b0a0f', panel: '#15131d', purple: '#7b5bf2' }, boxShadow: { glow: '0 0 35px rgba(123,91,242,.22)' } } },
  plugins: []
}