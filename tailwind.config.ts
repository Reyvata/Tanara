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
        talk: {
          "0%,100%": { transform: "scaleY(1) scaleX(1)" },
          "20%": { transform: "scaleY(0.9) scaleX(1.04)" },
          "50%": { transform: "scaleY(1.07) scaleX(0.97)" },
          "80%": { transform: "scaleY(0.94) scaleX(1.02)" },
        },
      },
      animation: {
        pop: "pop 0.4s ease-out",
        wiggle: "wiggle 0.4s ease-in-out",
        float: "float 3s ease-in-out infinite",
        talk: "talk 0.32s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
