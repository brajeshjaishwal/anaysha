/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html"],
  theme: {
    extend: {
      colors: {
        "eco-dark-green": "#1a2e1d",
        "eco-green": "#2d4a31",
        "eco-cream": "#f4f1e1",
        "eco-tan": "#ece6d2",
        "eco-clay": "#935436",
        "eco-accent": "#c18a5e",
      },
      fontFamily: {
        serif: ['"Playfair Display"', "serif"],
        sans: ["Montserrat", "sans-serif"],
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries"),
  ],
};
