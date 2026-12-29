import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // The decision-centre surface. See the palette block in globals.css
        // for what each role is for; components reference these, never hex.
        wb: {
          rail: "var(--wb-rail)",
          "rail-hover": "var(--wb-rail-hover)",
          "rail-active": "var(--wb-rail-active)",
          "rail-ink": "var(--wb-rail-ink)",
          "rail-muted": "var(--wb-rail-muted)",
          canvas: "var(--wb-canvas)",
          surface: "var(--wb-surface)",
          line: "var(--wb-line)",
          ink: "var(--wb-ink)",
          "ink-muted": "var(--wb-ink-muted)",
          accent: "var(--wb-accent)",
          "accent-hover": "var(--wb-accent-hover)",
          "accent-ink": "var(--wb-accent-ink)",
          "accent-surface": "var(--wb-accent-surface)",
          good: "var(--wb-good)",
          "good-surface": "var(--wb-good-surface)",
          warn: "var(--wb-warn)",
          "warn-surface": "var(--wb-warn-surface)",
          alert: "var(--wb-alert)",
          "alert-surface": "var(--wb-alert-surface)",
          scrim: "var(--wb-scrim)",
          info: "var(--wb-info)",
          "info-surface": "var(--wb-info-surface)",
          hub: "var(--wb-hub)",
          "hub-deep": "var(--wb-hub-deep)",
          "hub-ink": "var(--wb-hub-ink)",
          "hub-muted": "var(--wb-hub-muted)",
          "hub-highlight": "var(--wb-hub-highlight)",
          "hub-link": "var(--wb-hub-link)",
          unknown: "var(--wb-unknown)",
          "unknown-surface": "var(--wb-unknown-surface)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
