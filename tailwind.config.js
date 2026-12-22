/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['index.html', 'about.html', 'contact.html', 'script.js'],
  theme: {
    extend: {
      fontFamily: {
        serif: 'DM Serif Text, serif',
        sans: 'DM Sans, sans-serif',
      },
    },
  },
  plugins: [],
}
