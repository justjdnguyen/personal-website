/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Gambarino'", "Georgia", "serif"],
        sans: ["'General Sans'", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        room: {
          bg: "#0c0a08",
          surface: "#181512",
          raised: "#221e1a",
          ink: "#ffffff",
          muted: "#9e9890",
          gold: "#c9a45a",
          red: "#d93829",
        },
      },
    },
  },
  plugins: [require("@tailwindcss/aspect-ratio")],
};
