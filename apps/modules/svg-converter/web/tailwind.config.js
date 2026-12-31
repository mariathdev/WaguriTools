/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nerd: {
          violet: '#F4F4F5',
          'violet-hover': '#D9D9DE',
          neon: '#E7E7EA',
          bg: '#0E0E10',
          card: '#17171A',
          'card-hover': '#26262B',
          text: '#F4F4F5',
          heading: '#FFFFFF',
          muted: '#A1A1AA',
          'border-subtle': '#26262B',
          'border-active': '#34343A',
          'border-focus': '#F4F4F5'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'violet-glow': '0 0 25px -5px rgba(244, 244, 245, 0.4)',
        'neon-glow': '0 0 35px -5px rgba(228, 228, 231, 0.5)',
        'card-soft': '0 10px 30px -10px rgba(0, 0, 0, 0.5)'
      },
      backgroundImage: {
        'nerd-gradient': 'linear-gradient(135deg, #F4F4F5 0%, #E7E7EA 100%)'
      }
    }
  },
  plugins: []
};
