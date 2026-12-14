import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        crimson: { DEFAULT: "#C62828", dark: "#8E1B1B", light: "#E57373" },
        evergreen: { DEFAULT: "#1B5E20", dark: "#0F3D13", light: "#4C8C4A" },
        snow: { DEFAULT: "#FFFDF9", cream: "#FFF6E6", deep: "#F3E7D1" },
        gold: { DEFAULT: "#D4AF37", light: "#F0D77B", dark: "#A8871F" },
        cocoa: { DEFAULT: "#4A2C17", light: "#7A5236" },
      },
      fontFamily: {
        display: ["var(--font-display)", "cursive"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        cozy: "0 12px 30px -12px rgba(74, 44, 23, 0.35)",
        pop: "0 4px 0 0 rgba(0,0,0,0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
