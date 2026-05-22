/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './ERP/components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fdf9ed',
          100: '#f9f0d0',
          200: '#f3de9c',
          300: '#ecc860',
          400: '#e5b030',
          500: '#c9a84c',
          600: '#b8860b',
          700: '#956a09',
          800: '#7a5410',
          900: '#664613',
        },
        copper: '#b87333',
        wood: {
          light: '#8B5A2B',
          DEFAULT: '#5c3317',
          dark: '#3d2010',
        },
        charcoal: {
          50: '#f5f0e8',
          100: '#e8dcc8',
          200: '#c8b896',
          300: '#a09070',
          400: '#7a6a50',
          500: '#5a4a35',
          600: '#3d3020',
          700: '#2a2015',
          800: '#1a1208',
          900: '#0d0a04',
        },
        surface: {
          DEFAULT: '#1a1a1a',
          light: '#242424',
          lighter: '#2e2e2e',
          card: '#1e1c18',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'gold': '0 0 20px rgba(201, 168, 76, 0.15)',
        'gold-lg': '0 0 40px rgba(201, 168, 76, 0.2)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'card-hover': '0 8px 32px rgba(0, 0, 0, 0.6)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'pulse-gold': 'pulseGold 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 168, 76, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(201, 168, 76, 0)' },
        },
      },
    },
  },
  plugins: [],
}
