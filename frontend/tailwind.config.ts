import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FFFFFF",
        surface: "#FAFAFA",
        primary: {
          DEFAULT: "#111111",
          hover: "#222222"
        },
        secondary: {
          DEFAULT: "#666666",
          hover: "#555555"
        },
        border: "#ECECEC",
        success: "#16A34A",
        error: "#DC2626",
      },
      borderRadius: {
        '20': '20px',
      },
      boxShadow: {
        'soft': '0 4px 30px rgba(0, 0, 0, 0.03), 0 2px 10px rgba(0, 0, 0, 0.02)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      spacing: {
        '8': '8px',
        '16': '16px',
        '24': '24px',
        '32': '32px',
        '40': '40px',
        '48': '48px',
        '64': '64px',
      }
    },
  },
  plugins: [],
} satisfies Config
