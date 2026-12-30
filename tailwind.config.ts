import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#071C33",
          950: "#04121F",
          900: "#071C33",
          800: "#0B2947",
          700: "#14395E",
        },
        brand: {
          navy: "#0A3A88",
          blue: "#0C6FE8",
          sky: "#33A1F2",
          red: "#C8102E",
          amber: "#F29F05",
          gold: "#C99A5B",
        },
        ivory: {
          DEFAULT: "#F7F4EE",
          50: "#FCFAF6",
          100: "#F7F4EE",
          200: "#EFEAE0",
          300: "#E4DDCF",
        },
        mist: "#E9F1FA",
        slateink: "#55657A",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      boxShadow: {
        soft: "0 24px 70px -30px rgba(7, 28, 51, 0.35)",
        card: "0 18px 50px -24px rgba(7, 28, 51, 0.28)",
        glow: "0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px -30px rgba(51,161,242,0.45)",
      },
      backgroundImage: {
        "grain":
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "ken-burns": {
          "0%": { transform: "scale(1.02)" },
          "100%": { transform: "scale(1.14)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "80%, 100%": { transform: "scale(1.8)", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        "ken-burns": "ken-burns 16s ease-out both",
        shimmer: "shimmer 1.8s infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.22,1,0.36,1) infinite",
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
