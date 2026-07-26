import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#071013",
        pine: "#0c2f2f",
        mint: "#7ee4c4",
        brass: "#d6aa55",
        cloud: "#edf7f4"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(126, 228, 196, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
