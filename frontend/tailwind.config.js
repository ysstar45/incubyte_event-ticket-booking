/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17243b",
        coral: {
          DEFAULT: "#f16151",
          dark: "#dc4e41",
        },
      },
    },
  },
  plugins: [],
};
