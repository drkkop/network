// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "sans-serif"],
      },
      colors: {
        bg: "var(--color-bg)",
        bgCard: "var(--color-bg-card)",
        bgHover: "var(--color-bg-hover)",
        border: "var(--color-border)",
        text: "var(--color-text)",

        accent: "var(--color-accent)",
        accentLight: "var(--color-accent-light)",
        accentDark: "var(--color-accent-dark)",
      },
      borderRadius: {
        DEFAULT: "var(--radius)",
        lg: "calc(var(--radius) + 4px)",
      },
      boxShadow: {
        card: "0 4px 20px rgba(0,0,0,0.25)",
        glow: "0 0 15px rgba(124,58,237,.4)",
      },
    },
  },
  plugins: [],
};