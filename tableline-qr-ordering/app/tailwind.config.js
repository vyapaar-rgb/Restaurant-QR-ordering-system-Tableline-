/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EAF1EC',
          100: '#D4E3D9',
          200: '#A9C7B4',
          300: '#7DA98F',
          400: '#558E6D',
          500: '#3B7657',
          600: '#2E5F46',
          700: '#234C38',
          800: '#1C4435',
          900: '#173D32',
          950: '#102A22',
        },
        cream: {
          50: '#FDFCF9',
          100: '#F8F6F0',
          200: '#F1EDE3',
          300: '#E5DFD2',
          400: '#D4CCBB',
        },
        ink: {
          900: '#202722',
          700: '#3C443E',
          500: '#777D77',
          400: '#949A94',
          300: '#C8CDC8',
        },
        line: '#E3DFD4',
        brand: {
          red: '#173D32',
          'red-dark': '#102A22',
          'red-deep': '#0C211B',
          orange: '#3B7657',
          'orange-light': '#4E8C6B',
          amber: '#B57B2E',
          'amber-light': '#D49A47',
          cream: '#F8F6F0',
          'cream-warm': '#F1EDE3',
          'cream-dark': '#E5DFD2',
          charcoal: '#202722',
          'charcoal-light': '#3C443E',
          'charcoal-deep': '#101C18',
          veg: '#2D6A4F',
          nonveg: '#A44234',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['DM Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 2px rgba(23, 61, 50, 0.04), 0 4px 14px rgba(23, 61, 50, 0.04)',
        'soft': '0 2px 6px rgba(23, 61, 50, 0.05), 0 12px 32px rgba(23, 61, 50, 0.06)',
        'card': '0 1px 3px rgba(32, 39, 34, 0.05), 0 16px 40px -12px rgba(23, 61, 50, 0.12)',
        'device': '0 28px 60px -18px rgba(16, 42, 34, 0.30), 0 0 0 1px rgba(23, 61, 50, 0.08)',
      },
      transitionTimingFunction: {
        'editorial': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideLeft: {
          '0%': { opacity: '0', transform: 'translateX(18px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-left': 'slideLeft 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      }
    },
  },
  plugins: [],
};
