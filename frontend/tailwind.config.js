/**
 * ============================================================================
 *  Configuración de Tailwind CSS
 * ----------------------------------------------------------------------------
 *  Paleta institucional basada en el azul corporativo #1E3A8A de CERTUS.
 * ============================================================================
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Colores institucionales ajustados al nuevo estilo visual
        certus: {
          50: '#EFF4FF',
          100: '#DBE6FF',
          200: '#BFD2FF',
          300: '#93B4FF',
          400: '#608CFF',
          500: '#3B6BF5',
          600: '#2551E0',
          700: '#1E43BE',
          800: '#1E3A8A',
          900: '#0F1B40', // Deep Dark Blue
          950: '#0A1128', // Extreme Dark Blue for gradients
        },
        // Colores para el gradiente del diseño fluido
        design: {
          dark: '#0f0c29',
          medium: '#302b63',
          light: '#24243e',
          accent: '#00d2ff',
          accentDark: '#3a7bd5',
        },
        // Colores de apoyo para estados de documentos
        estado: {
          vigente: '#059669',
          porActualizar: '#D97706',
          obsoleto: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(15, 27, 64, 0.06), 0 8px 24px -12px rgba(15, 27, 64, 0.25)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        'scale-in': 'scale-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
