import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        olive: "#123E32",
        forestDark: "#0B2D24",
        sage: "#82977D",
        ivory: "#F7F6F0",
        sand: "#E8E5DC",
        terracotta: "#D8B777",
        charcoal: "#252824",
        softGray: "#777B74",
        warmBorder: "#E8E5DC",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      maxWidth: {
        content: "1440px",
      },
      transitionTimingFunction: {
        editorial: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
