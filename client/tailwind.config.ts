import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter Variable'", "'Noto Sans Bengali Variable'", "system-ui", "sans-serif"],
        display: ["'Inter Variable'", "'Noto Sans Bengali Variable'", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["clamp(2.5rem, 7vw, 4.5rem)", { lineHeight: "1.08", letterSpacing: "-0.03em" }],
        h1: ["clamp(2rem, 5vw, 3rem)", { lineHeight: "1.15" }],
        h2: ["clamp(1.625rem, 4vw, 2.25rem)", { lineHeight: "1.2" }],
        h3: ["clamp(1.25rem, 3vw, 1.5rem)", { lineHeight: "1.3" }],
        h4: ["1.125rem", { lineHeight: "1.4" }],
        "body-lg": ["1.125rem", { lineHeight: "1.75" }],
      },
      boxShadow: { soft: "0 12px 32px -16px rgb(6 78 59 / 0.22)" },
      colors: {
        forest: { 700: "#175c41", 900: "#0c3527", 950: "#06231a" },
        mint: { 100: "#d9f7e8" },
        danger: "#dc2626", success: "#15803d", warning: "#b45309", info: "#0369a1",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        border: "hsl(var(--border))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 2px)", sm: "calc(var(--radius) - 4px)" },
    },
  },
  plugins: [],
};

export default config;
