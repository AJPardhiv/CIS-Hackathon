/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        command: {
          bg: "#0B0F14",
          panel: "#121821",
          accent: "#00C2FF",
          secondary: "#FFD700",
          safe: "#22C55E",
          warning: "#F59E0B",
          critical: "#EF4444"
        }
      },
      fontFamily: {
        sans: ["Inter", "Poppins", "Segoe UI", "sans-serif"]
      },
      boxShadow: {
        panel: "0 1px 0 rgba(255,255,255,0.04) inset, 0 20px 45px rgba(0,0,0,0.35)"
      },
      animation: {
        pulsegrid: "pulsegrid 8s ease-in-out infinite",
        risein: "risein 500ms ease-out"
      },
      keyframes: {
        pulsegrid: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "0.6" }
        },
        risein: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
};
