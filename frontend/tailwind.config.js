/** 
 * @type {import('tailwindcss').Config} 
 * */

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        // Hard, offset shadows for a pixelated depth effect
        'pixel': '4px 4px 0px 0px rgba(0,0,0,1)',
        'pixel-sm': '2px 2px 0px 0px rgba(0,0,0,1)',
        'pixel-dark': '4px 4px 0px 0px rgba(255,255,255,1)',
      },
      imageRendering: {
        'pixelated': 'pixelated',
      },
    },
  },
  plugins: [],
};