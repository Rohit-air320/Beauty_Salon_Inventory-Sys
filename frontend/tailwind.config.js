/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        surface: "#F7F7F5",
        ink: {
          DEFAULT: "#1C1C1E",
          soft: "#5A5A5E",
          faint: "#8B8B8F",
        },
        line: "#E3E2DE",
        primary: {
          50: "#EAF3F1",
          100: "#D2E5E0",
          400: "#1D7A69",
          500: "#0B5D4D",
          600: "#094A3D",
          700: "#073A30",
        },
        accent: {
          DEFAULT: "#A8823D",
          light: "#F3ECDC",
        },
        danger: {
          DEFAULT: "#B3261E",
          light: "#FBEAE9",
        },
        success: {
          DEFAULT: "#1E7B4D",
          light: "#E9F5EE",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        serif: ["\"Source Serif 4\"", "Georgia", "serif"],
      },
      boxShadow: {
        modal: "0 20px 50px -12px rgba(28, 28, 30, 0.25)",
        popover: "0 8px 24px -4px rgba(28, 28, 30, 0.12)",
      },
      keyframes: {
        "modal-in": {
          "0%": { opacity: "0", transform: "scale(0.96) translateY(4px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "modal-in": "modal-in 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
        "toast-in": "toast-in 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
