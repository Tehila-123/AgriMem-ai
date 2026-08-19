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
        background: "var(--background)",
        foreground: "var(--foreground)",
        agri: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
          950: "#052e16",
        },
        earth: {
          50: "#fdf8f6",
          100: "#f2e8e5",
          200: "#e8d7d1",
          300: "#d3bbb0",
          400: "#bc9b8a",
          500: "#a47e6b",
          600: "#8c6653",
          700: "#73503f",
          800: "#5c4033",
          900: "#4a342a",
          950: "#281b16",
        }
      },
    },
  },
  plugins: [],
};
export default config;
