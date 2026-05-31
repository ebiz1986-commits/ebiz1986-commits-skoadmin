/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        paper: "var(--paper)",
        card: "var(--card)",
        line: "var(--line)",
        accent: {
          DEFAULT: "var(--accent)",
          success: "var(--accent-2)",
        },
        gold: "var(--gold)",
        bad: "var(--bad)",
        info: "var(--info)",
        muted: "var(--muted)",
      },
      fontFamily: {
        serif: ["Fraunces", "Instrument Serif", "serif"],
        sans: ["Inter", "Geist Sans", "sans-serif"],
        mono: ["IBM Plex Mono", "Geist Mono", "monospace"],
      },
      boxShadow: {
        hairline: "0 1px 2px 0 rgba(26, 22, 20, 0.05)",
        warm: "0 4px 20px -2px rgba(184, 70, 14, 0.04), 0 2px 8px -1px rgba(184, 70, 14, 0.02)",
      },
      borderWidth: {
        hairline: "0.5px",
      }
    },
  },
  plugins: [],
}
