/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        outfit: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#2661E7',
          hover: '#1a4fc2',
          light: 'rgba(38, 97, 231, 0.08)',
        },
        success: {
          DEFAULT: '#059669',
          light: 'rgba(5, 150, 105, 0.1)',
        },
        danger: {
          DEFAULT: '#dc2626',
          light: 'rgba(220, 38, 38, 0.1)',
        },
        warning: {
          DEFAULT: '#d97706',
          light: 'rgba(217, 119, 6, 0.1)',
        },
        surface: {
          bg: '#EFEFED',
          card: '#FCFCFC',
          sidebar: '#FFFFFF',
        },
        txt: {
          DEFAULT: '#111827',
          secondary: '#4b5563',
          muted: '#9ca3af',
        },
        border: {
          DEFAULT: 'rgba(0, 0, 0, 0.08)',
        },
      },
      borderRadius: {
        card: '14px',
        btn: '8px',
        xs: '6px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        md: '0 4px 16px rgba(0,0,0,0.08)',
        lg: '0 10px 30px rgba(0,0,0,0.1)',
      },
      spacing: {
        sidebar: '248px',
        'sidebar-sm': '72px',
        header: '64px',
      },
      transitionDuration: {
        fast: '180ms',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { transform: 'translateY(18px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.18s ease',
        slideUp: 'slideUp 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
}
