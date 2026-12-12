import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-fredoka)", "ui-rounded", "system-ui", "sans-serif"],
      },
      colors: {
        tanara: {
          sky: "#E6F4FF",
          blue: "#1D71B8",
          sun: "#FFC300",
          grass: "#2A9D8F",
          berry: "#E63946",
        },
      },
      borderRadius: {
        toddler: "2rem",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.18)" },
          "100%": { transform: "scale(1)" },
        },
        wiggle: {
          "0%,100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-8px)" },
          "75%": { transform: "translateX(8px)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        // Lively "talking" bounce: the character hops up, squashes as it lands
        // (jelly-style), and nods side to side — reads as happily chattering,
        // not just a flat shake.
        talk: {
          "0%": { transform: "translateY(0) scaleX(1) scaleY(1) rotate(0deg)" },
          "15%": { transform: "translateY(-11%) scaleX(0.97) scaleY(1.06) rotate(-2.5deg)" },
          "32%": { transform: "translateY(0) scaleX(1.07) scaleY(0.93) rotate(0deg)" },
          "50%": { transform: "translateY(-7%) scaleX(0.98) scaleY(1.04) rotate(2.5deg)" },
          "68%": { transform: "translateY(0) scaleX(1.05) scaleY(0.96) rotate(0deg)" },
          "84%": { transform: "translateY(-3%) scaleX(0.99) scaleY(1.02) rotate(-1.5deg)" },
          "100%": { transform: "translateY(0) scaleX(1) scaleY(1) rotate(0deg)" },
        },
      },
      animation: {
        pop: "pop 0.4s ease-out",
        wiggle: "wiggle 0.4s ease-in-out",
        float: "float 3s ease-in-out infinite",
        talk: "talk 0.65s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
