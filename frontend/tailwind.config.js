/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#003fb1",
        "on-primary": "#ffffff",
        "primary-container": "#1a56db",
        "on-primary-container": "#d4dcff",
        "primary-fixed": "#dbe1ff",
        "secondary": "#006c4a",
        "on-secondary": "#ffffff",
        "secondary-container": "#82f5c1",
        "on-secondary-container": "#00714e",
        "on-secondary-fixed-variant": "#005137",
        "surface": "#f9f9ff",
        "on-surface": "#151c27",
        "on-surface-variant": "#434654",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f0f3ff",
        "surface-container-high": "#e2e8f8",
        "surface-container-highest": "#dce2f3",
        "outline": "#737686",
        "outline-variant": "#c3c5d7",
        "error": "#ba1a1a",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",
      }
    }
  },
  presets: [require("nativewind/preset")],
};