/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Zuli design tokens (match zuli-web)
        "zuli-app": "#f9fafb",
        "zuli-surface": "#ffffff",
        "zuli-text-primary": "#111827",
        "zuli-text-secondary": "#6b7280",
        "zuli-text-muted": "#6b7280",
        "zuli-border": "#e5e7eb",
        "zuli-primary": {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          500: "#3b82f6",
          700: "#2563eb",
          900: "#1e3a8a",
        },
        "zuli-neutral": {
          50: "#f9fafb",
          100: "#f3f4f6",
          200: "#d1d5db",
          300: "#e5e7eb",
          500: "#6b7280",
          700: "#374151",
          900: "#111827",
        },
        "zuli-yellow-state": "#fef3c7",
      },
      borderRadius: {
        "zuli": "8px",
      },
    },
  },
  plugins: [],
};
