import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#0A0F2E",
        "navy-light": "#111640",
        gold: "#C9A84C",
        "off-white": "#F5F4F0",
        primary: {
          DEFAULT: "#4D71A3",
          hover: "#3B5B88",
        },
        secondary: "#0A0F2E",
        cream: "#FDFBF7",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["'Playfair Display'", "serif"],
      },
      animation: {
        "fade-up": "fadeUp 0.6s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
