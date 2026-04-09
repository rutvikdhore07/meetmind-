import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Mic, CheckSquare, BookOpen, User, LogOut, Menu, X, ChevronRight, Search } from 'lucide-react';
import useAuthStore from '../../store/authStore.js';
import GlobalSearch from '../ui/GlobalSearch.jsx';
const NAV=[{to:'/dashboard',icon:LayoutDashboard,label:'Dashboard'},{to:'/record',icon:Mic,label:'Record'},{to:'/actions',icon:CheckSquare,label:'Actions'},{to:'/knowledge',icon:BookOpen,label:'Knowledge'},{to:'/profile',icon:User,label:'Profile'}];
export function MindLogo({size=28}){return(<svg width={size} height={size} viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="9" fill="url(#mmg)"/><path d="M9 16c0-3.866 3.134-7 7-7s7 3.134 7 7" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M9 16c0 3.866 3.134 7 7 7" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round"/><rect x="14" y="20" width="4" height="4" rx="2" fill="white"/>{[0,1,2,3,4].map((i)=><rect key={i} x={10+i*3} y={13} width="2" height={3+i%3} rx="1" fill="white" opacity={0.55+i*0.09}/>)}<defs><linearGradient id="mmg" x1="0" y1="0" x2="32" y2="32"><stop offset="0%" stopColor="#6C5CE7"/><stop offset="100%" stopColor="#00F5A0"/></linearGradient></defs></svg>);}
export default function AppLayout(){
  const[mobileOpen,setMobileOpen]=useState(false);const[searchOpen,setSearchOpen]=useState(false);
  const{signOut,user}=useAuthStore();const navigate=useNavigate();
  const handleSignOut=async()=>{await signOut();navigate('/');};
  return(
    <div className="flex h-screen overflow-hidden bg-ink-950 bg-hero-mesh">
      <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-white/[0.06] bg-ink-900/70 backdrop-blur-xl"><SidebarInner user={user} onSignOut={handleSignOut} onSearch={()=>setSearchOpen(true)}/></aside>
      <AnimatePresence>{mobileOpen&&(<><motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden" onClick={()=>setMobileOpen(false)}/><motion.aside initial={{x:-260}} animate={{x:0}} exit={{x:-260}} transition={{type:'spring',damping:28,stiffness:280}} className="fixed inset-y-0 left-0 z-50 w-60 flex flex-col border-r border-white/[0.06] bg-ink-900/95 backdrop-blur-xl md:hidden"><SidebarInner user={user} onSignOut={handleSignOut} onClose={()=>setMobileOpen(false)} onSearch={()=>{setMobileOpen(false);setSearchOpen(true);}}/></motion.aside></>)}</AnimatePresence>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden flex items-center justify-between px-4 h-14 border-b border-white/[0.06] bg-ink-900/70 backdrop-blur-xl shrink-0">
          <button onClick={()=>setMobileOpen(true)} className="p-2 rounded-lg hover:bg-white/[0.05]"><Menu size={20}/></button>
          <div className="flex items-center gap-2"><MindLogo size={22}/><span className="font-bold text-sm">MeetMind</span></div>
          <button onClick={()=>setSearchOpen(true)} className="p-2 rounded-lg hover:bg-white/[0.05]"><Search size={18}/></button>
        </div>
        <main className="flex-1 overflow-y-auto"><motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.25,ease:[0.16,1,0.3,1]}} className="h-full"><Outlet/></motion.div></main>
      </div>
      <AnimatePresence>{searchOpen&&<GlobalSearch onClose={()=>setSearchOpen(false)}/>}</AnimatePresence>
    </div>
  );
}
function SidebarInner({user,onSignOut,onClose,onSearch}){
  return(
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5"><MindLogo size={28}/><span className="font-bold text-[15px] tracking-tight">MeetMind</span></div>
        {onClose&&<button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/[0.05]"><X size={16}/></button>}
      </div>
      <div className="px-3 pt-4">
        <button onClick={onSearch} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl glass-hover text-sm text-white/35 hover:text-white/60 transition-colors">
          <Search size={14}/><span className="flex-1 text-left">Search…</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] font-mono">⌘K</span>
        </button>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({to,icon:Icon,label})=>(
          <NavLink key={to} to={to} end={to==='/dashboard'} onClick={onClose}
            className={({isActive})=>`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${isActive?'bg-volt/10 text-volt border border-volt/15':'text-white/45 hover:text-white/80 hover:bg-white/[0.04]'}`}>
            {({isActive})=><><Icon size={16} className={isActive?'text-volt':'text-white/35 group-hover:text-white/60'}/>{label}{isActive&&<ChevronRight size={13} className="ml-auto text-volt/50"/>}</>}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 pb-4 border-t border-white/[0.06] pt-3 space-y-1.5">
        <div className="px-3 py-2.5 rounded-xl glass border border-white/[0.06]">
          <p className="text-xs font-semibold text-white/75 truncate">{user?.user_metadata?.full_name||'User'}</p>
          <p className="text-[11px] text-white/30 truncate mt-0.5">{user?.email}</p>
        </div>
        <button onClick={onSignOut} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-white/35 hover:text-rose hover:bg-rose/10 transition-all"><LogOut size={14}/> Sign out</button>
      </div>
    </div>
  );
}
