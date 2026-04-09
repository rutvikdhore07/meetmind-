/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans:['"Plus Jakarta Sans"','sans-serif'], mono:['"Fira Code"','monospace'] },
      colors: {
        ink:  {950:'#060910',900:'#0C1120',800:'#121929',700:'#1A2540',600:'#243352'},
        neon: {DEFAULT:'#00F5A0',dim:'#00C87D'},
        volt: {DEFAULT:'#6C5CE7',dim:'#5549C0'},
        rose: {DEFAULT:'#F43F5E'},
        amber:{DEFAULT:'#F59E0B'},
        sky:  {DEFAULT:'#38BDF8'},
      },
      backgroundImage: {
        'hero-mesh':'radial-gradient(ellipse 80% 60% at 10% 0%,rgba(108,92,231,0.2) 0%,transparent 60%),radial-gradient(ellipse 60% 50% at 90% 80%,rgba(0,245,160,0.12) 0%,transparent 60%)',
      },
      boxShadow: {
        'neon':'0 0 24px rgba(0,245,160,0.25)',
        'volt':'0 0 24px rgba(108,92,231,0.3)',
        'glass':'0 8px 32px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.06)',
        'glass-lg':'0 20px 60px rgba(0,0,0,0.55),inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {'fade-up':'fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both','rec-ring':'recRing 1.5s ease-in-out infinite'},
      keyframes: {
        fadeUp:  {from:{opacity:'0',transform:'translateY(18px)'},to:{opacity:'1',transform:'translateY(0)'}},
        recRing: {'0%,100%':{boxShadow:'0 0 0 0 rgba(244,63,94,0.4)'},'50%':{boxShadow:'0 0 0 14px rgba(244,63,94,0)'}},
      },
    },
  },
  plugins: [],
};
