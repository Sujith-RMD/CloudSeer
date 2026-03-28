/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        /* ── Surface Hierarchy (obsidian glass layers) ── */
        surface: {
          DEFAULT: "#0e0e10",
          dim: "#0e0e10",
          bright: "#2c2c2f",
          variant: "#262528",
          tint: "#85adff",
        },
        "surface-container": {
          lowest: "#000000",
          low: "#131315",
          DEFAULT: "#19191c",
          high: "#1f1f22",
          highest: "#262528",
        },

        /* ── Primary (Blue) ── */
        primary: {
          DEFAULT: "#85adff",
          dim: "#699cff",
          container: "#6e9fff",
          fixed: "#6e9fff",
          "fixed-dim": "#5391ff",
          on: "#002c66",
          "on-container": "#002150",
        },

        /* ── Secondary (Purple) ── */
        secondary: {
          DEFAULT: "#ac8aff",
          dim: "#8455ef",
          container: "#5516be",
          fixed: "#dac9ff",
          "fixed-dim": "#ceb9ff",
          on: "#280067",
          "on-container": "#d9c8ff",
        },

        /* ── Tertiary (Mint/Green) ── */
        tertiary: {
          DEFAULT: "#9bffce",
          dim: "#58e7ab",
          container: "#69f6b8",
          fixed: "#69f6b8",
          "fixed-dim": "#58e7ab",
          on: "#006443",
          "on-container": "#005a3c",
        },

        /* ── Error (Red/Coral) ── */
        error: {
          DEFAULT: "#ff716c",
          dim: "#d7383b",
          container: "#9f0519",
          on: "#490006",
          "on-container": "#ffa8a3",
        },

        /* ── Neutral / On-surface ── */
        background: "#0e0e10",
        "on-background": "#f9f5f8",
        "on-surface": "#f9f5f8",
        "on-surface-variant": "#adaaad",
        outline: {
          DEFAULT: "#767577",
          variant: "#48474a",
        },
        "inverse-surface": "#fcf8fb",
        "inverse-on-surface": "#565457",
        "inverse-primary": "#005bc4",
      },

      fontFamily: {
        headline: ["Manrope", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        label: ["Inter", "system-ui", "sans-serif"],
      },

      borderRadius: {
        sm: "0.25rem",
        md: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.5rem",
      },

      boxShadow: {
        "glow-primary": "0 0 40px 0 rgba(133, 173, 255, 0.06)",
        "glow-primary-strong": "0 0 20px 0 rgba(133, 173, 255, 0.15)",
        "glow-secondary": "0 0 40px 0 rgba(172, 138, 255, 0.06)",
        "glow-secondary-strong": "0 0 20px 0 rgba(172, 138, 255, 0.15)",
        "glow-tertiary": "0 0 40px 0 rgba(155, 255, 206, 0.08)",
        "glow-tertiary-strong": "0 0 20px 0 rgba(155, 255, 206, 0.18)",
        "glow-error": "0 0 40px 0 rgba(255, 113, 108, 0.08)",
        "glow-error-strong": "0 0 20px 0 rgba(255, 113, 108, 0.20)",
        ambient: "0 4px 60px 0 rgba(0,0,0,0.4)",
      },

      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #85adff, #6e9fff)",
        "gradient-ai": "radial-gradient(circle, #ac8aff, #9bffce)",
        "gradient-surface":
          "linear-gradient(180deg, #131315 0%, #0e0e10 100%)",
      },

      animation: {
        breathe: "breathe 4s ease-in-out infinite",
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "cell-ripple": "cell-ripple var(--duration, 200ms) ease-out none 1 var(--delay, 0ms)",
      },

      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.15)", opacity: "0.6" },
        },
        "cell-ripple": {
          "0%": { opacity: "0.4" },
          "50%": { opacity: "0.8" },
          "100%": { opacity: "0.4" },
        },
      },

      spacing: {
        18: "4.5rem",
        88: "22rem",
      },
    },
  },
  plugins: [],
};
