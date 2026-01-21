/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#4A1D96",
          foreground: "#FFFFFF",
          50: "#F3EBFD",
          100: "#E0CFF9",
          200: "#C6A3F2",
          300: "#A873EA",
          400: "#8B46E0",
          500: "#6D28D9",
          600: "#5B21B6",
          700: "#4A1D96",
          800: "#3C1879",
          900: "#321564",
        },
        secondary: {
          DEFAULT: "#D4AF37",
          foreground: "#1A1A1A",
          50: "#FCF9E8",
          100: "#F8F1C8",
          200: "#F0E298",
          300: "#E8D268",
          400: "#DFC345",
          500: "#D4AF37",
          600: "#AA8C2C",
          700: "#806921",
          800: "#554616",
          900: "#2B230B",
        },
        muted: {
          DEFAULT: "#F2F0EB",
          foreground: "#666055",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(0,0,0,0.05)',
        'hover': '0 10px 40px -10px rgba(74,29,150,0.1)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};