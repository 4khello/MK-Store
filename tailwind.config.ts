import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fbf7ef",
          100: "#f4ead2",
          200: "#e8d1a0",
          300: "#ddb975",
          500: "#d4af5d",
          600: "#c69f48",
          700: "#9a7730"
        },
        ink: {
          900: "#0d0d0f",
          800: "#17171b",
          700: "#26262b"
        }
      },
      boxShadow: {
        soft: "0 14px 40px rgba(15, 15, 20, 0.08)",
        luxe: "0 18px 60px rgba(0, 0, 0, 0.16)"
      },
      borderRadius: {
        xl2: "1.25rem"
      }
    }
  },
  plugins: []
};

export default config;
