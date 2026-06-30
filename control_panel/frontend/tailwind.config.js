/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        muted: "#5d6872",
        line: "#d9e0e5",
        panel: "#f7f9fa",
        ok: "#1f7a4d",
        warn: "#a15c13",
        alert: "#b42318",
        brand: "#1f6f8b",
      },
      boxShadow: {
        soft: "0 1px 4px rgba(23, 32, 38, 0.08)",
      },
    },
  },
  plugins: [],
};
