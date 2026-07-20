import type { Config } from "tailwindcss";

/**
 * Lattis AI design tokens.
 * Ground #0B0F19 (near-black indigo) · accent cyan #06B6D4 / teal #2DD4BF.
 * Type: Space Grotesk (display) · Inter (body) · JetBrains Mono (data).
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#0B0F19",
        surface: "#111827",
        "surface-2": "#141B2D",
        line: "rgba(148, 163, 184, 0.12)",
        accent: {
          DEFAULT: "#06B6D4",
          teal: "#2DD4BF",
          glow: "rgba(6, 182, 212, 0.25)",
        },
        slate: {
          soft: "#94A3B8",
          dim: "#64748B",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "hero-radial":
          "radial-gradient(ellipse 80% 60% at 70% 20%, rgba(6,182,212,0.10), transparent 60%)",
        "card-sheen":
          "linear-gradient(180deg, rgba(255,255,255,0.03), transparent 40%)",
      },
      boxShadow: {
        glow: "0 0 24px rgba(6, 182, 212, 0.25)",
        "glow-sm": "0 0 12px rgba(6, 182, 212, 0.18)",
        card: "0 8px 30px rgba(2, 6, 23, 0.5)",
      },
      keyframes: {
        pulseline: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        pulseline: "pulseline 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
