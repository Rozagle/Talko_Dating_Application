/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', 
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1D9BF0", 
          hover: "#1A8CD8",
          dim: "rgba(29, 155, 240, 0.1)", 
        },
        love: {
          DEFAULT: "#F91880", 
          hover: "#D7156C",
        },
        black: {
          DEFAULT: "#000000",   
          card: "#16181C",     
          border: "#2F3336",    
          light: "#E7E9EA",     
        },
        white: {
          DEFAULT: "#FFFFFF",
          card: "#EFF3F4",      
          text: "#0F1419",      
          border: "#CFD9DE",
        }
      },
      fontFamily: {
        sans: [
          "TwitterChirp", 
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "sans-serif"
        ],
      },
      boxShadow: {
        'glow': '0 0 10px rgba(29, 155, 240, 0.5)', 
        'love-glow': '0 0 15px rgba(249, 24, 128, 0.6)', 
      },
      borderRadius: {
        '4xl': '2rem',
      }
    },
  },
  plugins: [], 
}