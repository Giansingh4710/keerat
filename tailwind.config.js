/** @type {import('tailwindcss').Config} */
// const flowbite = require('flowbite-react/tailwind')
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    // flowbite.content(),
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          100: "#001f3f",
          200: "#F58F29",
          300: "#5a0e0e",
        },
        secondary: {
          100: "#0074D9",
          200: "#466995",
        },
        btn: "#FFA500",
        third: "#1D4ED8",
        fourth: "#466995",
        five: "#7D4600",
        ink: {
          950: "#020b16",
          900: "#041629",
          800: "#001f3f",
          700: "#0a2c50",
          600: "#133a63",
          500: "#466995",
        },
        saffron: {
          DEFAULT: "#F58F29",
          light: "#FFA500",
          dark: "#7D4600",
        },
      },
      fontFamily: {
        gurmukhi: ["var(--font-gurmukhi)", "sans-serif"],
      },
    },
  },
  darkMode: "class",
  plugins: [
    // flowbite.plugin()
  ],
};
    // primary: '#001f3f',
    // secondary: '#F58F29',
    // third: "#FFA500",
    // fourth: '#466995',
    // five: '#7D4600',
