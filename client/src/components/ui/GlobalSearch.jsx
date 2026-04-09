import{useState,useEffect,useRef}from'react';import{motion}from'framer-motion';import{useNavigate}from'react-router-dom';import{Search,X,FileText,Layers}from'lucide-react';import{searchApi}from'../../services/api.js';import Spinner from'./Spinner.jsx';import{timeAgo}from'../../utils/format.js';
export default function GlobalSearch({onClose}){
  const[q,setQ]=useState('');const[results,setResults]=useState([]);const[loading,setLoading]=useState(false);
  const inputRef=useRef(null);const navigate=useNavigate();
  useEffect(()=>{inputRef.current?.focus();},[]);
  useEffect(()=>{const h=(e)=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[onClose]);
  useEffect(()=>{if(!q.trim()||q.length<2){setResults([]);return;}const t=setTimeout(async()=>{setLoading(true);try{const r=await searchApi.query(q);setResults(r.data.data||[]);}catch{setResults([]);}finally{setLoading(false);}},350);return()=>clearTimeout(t);},[q]);
  const go=(id)=>{navigate(`/meetings/${id}`);onClose();};
  const hl=(text,term)=>{if(!text||!term)return text;const idx=text.toLowerCase().indexOf(term.toLowerCase());if(idx<0)return text;return<>{text.slice(0,idx)}<mark className="bg-neon/20 text-neon rounded px-0.5">{text.slice(idx,idx+term.length)}</mark>{text.slice(idx+term.length)}</>;};
  return(
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
      <motion.div initial={{opacity:0,y:-20,scale:0.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-10,scale:0.97}} transition={{duration:0.18,ease:[0.16,1,0.3,1]}} className="relative w-full max-w-xl glass rounded-2xl shadow-glass-lg overflow-hidden" onClick={(e)=>e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.07]">
          {loading?<Spinner size={17}/>:<Search size={17} className="text-white/30 shrink-0"/>}
          <input ref={inputRef} type="text" value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search meetings, transcripts…" className="flex-1 bg-transparent text-sm text-white placeholder:text-white/25 outline-none"/>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white/70 transition-colors"><X size={15}/></button>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {results.length===0&&q.length>=2&&!loading&&<p className="text-sm text-white/30 text-center py-8">No results for "{q}"</p>}
          {results.length===0&&q.length<2&&<p className="text-xs text-white/20 text-center py-6">Type to search across all meetings…</p>}
          {results.map((r)=>(
            <button key={r.id} onClick={()=>go(r.id)} className="w-full flex items-start gap-3 px-4 py-3 hover:bg-white/[0.04] transition-colors text-left border-b border-white/[0.04] last:border-0">
              <div className="w-7 h-7 rounded-lg bg-volt/10 border border-volt/15 flex items-center justify-center shrink-0 mt-0.5">{r.type==='meeting'?<Layers size={13} className="text-volt"/>:<FileText size={13} className="text-volt"/>}</div>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium text-white/85 truncate">{hl(r.title,q)}</p>{r.excerpt&&<p className="text-xs text-white/35 mt-0.5 line-clamp-2 leading-relaxed">{hl(r.excerpt,q)}</p>}</div>
              <span className="text-[10px] text-white/20 shrink-0 mt-1">{timeAgo(r.date)}</span>
            </button>
          ))}
        </div>
        <div className="px-4 py-2 border-t border-white/[0.06] flex gap-3 text-[10px] text-white/20"><span>↵ open</span><span>esc close</span></div>
      </motion.div>
    </motion.div>
  );
}
