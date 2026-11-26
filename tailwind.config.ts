const config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FFFDF7",
          100: "#FFF8E9",
          200: "#F7EDD7",
          300: "#EBDCC0",
        },
        forest: {
          DEFAULT: "#225E33",
          50: "#EDF7EF",
          100: "#D6EBD9",
          200: "#A7D4AE",
          300: "#71B77E",
          400: "#459657",
          500: "#2E7740",
          600: "#225E33",
          700: "#194A29",
          800: "#123A20",
          900: "#0C2918",
        },
        lime: {
          DEFAULT: "#BEF04A",
          100: "#F4FBD8",
          200: "#E7F8A8",
          300: "#D6F86B",
          400: "#BEF04A",
          500: "#9FDD2B",
          600: "#7FBC18",
        },
      },
      fontFamily: {
        sans: ["Inter", "Avenir Next", "Segoe UI", "Helvetica Neue", "sans-serif"],
        display: ["Avenir Next", "Inter", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 60px -20px rgba(20, 58, 32, 0.35)",
        card: "0 12px 40px -16px rgba(24, 60, 35, 0.28)",
        glow: "0 0 0 1px rgba(190, 240, 74, 0.4), 0 18px 50px -20px rgba(158, 221, 43, 0.55)",
      },
      backgroundImage: {
        "cream-grid":
          "linear-gradient(rgba(34,94,51,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(34,94,51,0.045) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;
