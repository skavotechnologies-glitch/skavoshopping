/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FAF9F6',
        stone: {
          50: '#FAF9F6',
          100: '#F5F4F0',
          200: '#E7E5E0',
          300: '#D6D3CC',
          400: '#A8A296',
          500: '#78716C',
          600: '#57534E',
          700: '#44403C',
          800: '#292524',
          900: '#1C1917',
          950: '#0C0A09',
        },
        gold: {
          50: '#FDFBF4',
          100: '#FBF5E5',
          200: '#F6E8BF',
          300: '#EFD68C',
          400: '#E5C059',
          500: '#D4AF37', // Sartorial champagne gold
          600: '#B89223',
          700: '#947219',
          800: '#775916',
          900: '#644A16',
        },
        primary: {
          DEFAULT: '#1E293B',
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
        },
        dark: {
          DEFAULT: '#121214',
          800: '#1F1F24',
          900: '#121214',
          950: '#0A0A0C',
        },
        accent: {
          DEFAULT: '#D4AF37',
          50: '#FDFBF4',
          100: '#FBF5E5',
          200: '#F6E8BF',
          300: '#EFD68C',
          400: '#E5C059',
          500: '#D4AF37',
          600: '#B89223',
          700: '#947219',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.06)',
        'premium': '0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 0 1px 1px rgba(0, 0, 0, 0.04)',
        'glow': '0 0 25px -5px rgba(212, 175, 55, 0.25)',
        'luxury': '0 10px 30px -5px rgba(18, 18, 20, 0.1), 0 0 0 1px rgba(18, 18, 20, 0.05)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}

