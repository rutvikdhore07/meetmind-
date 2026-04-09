import{useState,useRef,useEffect}from'react';import{motion,AnimatePresence}from'framer-motion';import{BookOpen,Send,Trash2,User,Sparkles,Brain}from'lucide-react';import{chatApi}from'../services/api.js';import Spinner from'../components/ui/Spinner.jsx';import toast from'react-hot-toast';import{fmtDate}from'../utils/format.js';
const STARTERS=['What are the most common topics across all meetings?','List all open action items from recent meetings.','What key decisions were made this week?','Summarize what was discussed about the product roadmap.','Who are the most frequently mentioned people?'];
export default function KnowledgePage(){
  const[messages,setMessages]=useState([]);const[input,setInput]=useState('');const[sending,setSending]=useState(false);const[loading,setLoading]=useState(true);
  const bottomRef=useRef(null);const taRef=useRef(null);
  useEffect(()=>{chatApi.history('knowledge').then((r)=>setMessages(r.data.data||[])).catch(()=>{}).finally(()=>setLoading(false));},[]);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'});},[messages,sending]);
  const send=async(text)=>{const q=(text||input).trim();if(!q||sending)return;setInput('');setSending(true);setMessages((p)=>[...p,{id:'tmp',role:'user',content:q,created_at:new Date().toISOString()}]);
    try{const r=await chatApi.send(null,q,'knowledge');const{question:sq,answer}=r.data.data;setMessages((p)=>[
  ...p.filter((m)=>m.id!=='tmp'),
  { ...sq, created_at: new Date().toISOString() },
  { ...answer, created_at: new Date().toISOString() }
]);}catch(e){setMessages((p)=>p.filter((m)=>m.id!=='tmp'));toast.error(e.message);}finally{setSending(false);taRef.current?.focus();}};
  const clear=async()=>{if(!confirm('Clear knowledge base chat history?'))return;try{await chatApi.clear('knowledge');setMessages([]);toast.success('Cleared');}catch(e){toast.error(e.message);}};
  return(
    <div className="max-w-3xl mx-auto px-6 py-8 flex flex-col" style={{height:'calc(100vh - 56px)'}}>
      <div className="flex items-start justify-between mb-5 shrink-0">
        <div><div className="flex items-center gap-2 mb-1"><div className="w-8 h-8 rounded-xl bg-volt/15 border border-volt/20 flex items-center justify-center"><BookOpen size={15} className="text-volt"/></div><h1 className="text-xl font-bold text-white">Knowledge Base</h1></div><p className="text-sm text-white/35">Chat with intelligence from all your meetings</p></div>
        {messages.length>0&&<button onClick={clear} className="btn-ghost !py-2 text-xs"><Trash2 size={13}/>Clear</button>}
      </div>
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-volt/[0.07] border border-volt/15 text-xs text-volt/80 mb-4 shrink-0"><Brain size={14} className="shrink-0 mt-0.5"/><p>This assistant has access to all your processed meetings. Ask questions across your entire meeting history.</p></div>
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
        {loading&&<div className="flex justify-center pt-10"><Spinner size={24}/></div>}
        {!loading&&messages.length===0&&<div className="pt-4"><p className="text-xs text-white/25 text-center mb-4">Try asking one of these:</p><div className="space-y-2">{STARTERS.map((q)=><button key={q} onClick={()=>send(q)} className="w-full text-left text-xs px-4 py-3 rounded-xl glass-hover border border-white/[0.06] text-white/45 hover:text-white/75 transition-all leading-relaxed">{q}</button>)}</div></div>}
        <AnimatePresence initial={false}>{messages.map((msg)=><motion.div key={msg.id || Math.random()} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:0.25}}><Bubble msg={msg}/></motion.div>)}</AnimatePresence>
        {sending&&<div className="flex gap-2.5"><div className="w-6 h-6 rounded-full bg-volt/20 border border-volt/20 flex items-center justify-center shrink-0 mt-1"><Sparkles size={11} className="text-volt"/></div><div className="px-4 py-3 rounded-2xl rounded-tl-sm glass border border-white/[0.06] flex items-center gap-1.5">{[0,1,2].map((i)=><span key={i} className="typing-dot w-1.5 h-1.5 rounded-full bg-white/30 block" style={{animationDelay:`${i*0.15}s`}}/>)}</div></div>}
        <div ref={bottomRef}/>
      </div>
      <div className="shrink-0 pt-4 border-t border-white/[0.06] mt-4">
        <div className="flex gap-2 items-end">
          <textarea ref={taRef} rows={1} value={input} onChange={(e)=>{setInput(e.target.value);e.target.style.height='auto';e.target.style.height=Math.min(e.target.scrollHeight,120)+'px';}} onKeyDown={(e)=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask anything about your meetings…" disabled={sending} className="input-dark resize-none overflow-hidden leading-relaxed flex-1"/>
          <button onClick={()=>send()} disabled={!input.trim()||sending} className="btn-volt shrink-0 !p-2.5 !gap-0"><Send size={15}/></button>
        </div>
        <p className="text-[10px] text-white/20 mt-1.5 pl-1">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
function Bubble({msg}){const isUser=msg.role==='user';return(<div className={`flex gap-2.5 ${isUser?'flex-row-reverse':''}`}><div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 ${isUser?'bg-volt':'bg-volt/20 border border-volt/20'}`}>{isUser?<User size={11} className="text-white"/>:<Sparkles size={11} className="text-volt"/>}</div><div className={`max-w-[82%] flex flex-col gap-1 ${isUser?'items-end':'items-start'}`}><div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${isUser?'bg-volt/20 text-white border border-volt/20 rounded-tr-sm':'glass border border-white/[0.07] text-white/80 rounded-tl-sm'}`}>{msg.content}</div><span className="text-[10px] text-white/20 px-1">{msg.created_at ? fmtDate(msg.created_at) : ''}</span></div></div>);}
