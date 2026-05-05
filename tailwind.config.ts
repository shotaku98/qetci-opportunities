import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          // surface — deep navy/slate, NOT heavy purple
          bg: "#0B1024",
          bgElev: "#101630",
          bgRow: "#141B38",
          // brand kit (preserved)
          purple: "#1D1055",
          blue: "#4F75B8",
          orange: "#D5643C",
          green: "#82B753",
          // text
          ink: "#F2F4FB",
          mute: "#9AA3C7",
          // ring/accents
          line: "#1F2A52",
        },
      },
      fontFamily: {
        sans: [
          "Nirmala UI",
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      keyframes: {
        slideDown: {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.25)" },
        },
      },
      animation: {
        slideDown: "slideDown 240ms ease-out",
        pulseDot: "pulseDot 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
