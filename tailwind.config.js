/** @type {import('tailwindcss').Config} */
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0a0a0a",
        foreground: "hsl(0 0% 98%)",
        border: "hsl(0 0% 100% / 0.2)",
        accent: {
          DEFAULT: "#7c3aed", // neon-ish purple
          foreground: "hsl(0 0% 98%)",
        },
      },
      boxShadow: {
        glass: "0 0 0 1px hsl(0 0% 100% / 0.08), 0 20px 60px hsl(0 0% 0% / 0.55)",
      },
      backdropBlur: {
        glass: "12px",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
