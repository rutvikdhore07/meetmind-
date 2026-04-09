import{useEffect,useState}from'react';import{motion,AnimatePresence}from'framer-motion';import{CheckSquare,Square,TrendingUp,Clock,RefreshCw}from'lucide-react';import{actionItemsApi}from'../services/api.js';import Spinner from'../components/ui/Spinner.jsx';import EmptyState from'../components/ui/EmptyState.jsx';import{Link}from'react-router-dom';import{timeAgo}from'../utils/format.js';import toast from'react-hot-toast';
export default function ActionItemsPage(){
  const[items,setItems]=useState([]);const[loading,setLoading]=useState(true);const[filter,setFilter]=useState('pending');const[toggling,setToggling]=useState(null);
  useEffect(()=>{load();},[]);
  const load=async()=>{setLoading(true);try{const r=await actionItemsApi.list();setItems(r.data.data||[]);}catch(e){toast.error(e.message);}finally{setLoading(false);}};
  const toggle=async(item)=>{setToggling(item.id);const ns=item.status==='completed'?'pending':'completed';try{await actionItemsApi.update(item.id,ns);setItems((p)=>p.map((i)=>i.id===item.id?{...i,status:ns}:i));}catch(e){toast.error(e.message);}finally{setToggling(null);}};
  const filtered=filter==='all'?items:items.filter((i)=>i.status===filter);
  const pc=items.filter((i)=>i.status==='pending').length,cc=items.filter((i)=>i.status==='completed').length;
  const pct=items.length?Math.round(cc/items.length*100):0;
  const PMAP={high:'bg-rose/10 text-rose border-rose/20',medium:'bg-amber/10 text-amber border-amber/20',low:'bg-sky/10 text-sky border-sky/20'};
  return(
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-start justify-between mb-8 gap-4">
        <div><h1 className="text-2xl font-bold text-white mb-1">Action Items</h1><p className="text-sm text-white/35">Tasks extracted from all your meetings</p></div>
        <button onClick={load} className="btn-ghost !py-2"><RefreshCw size={14}/>Refresh</button>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[{label:'Pending',value:pc,icon:Clock,color:'#F59E0B',bg:'rgba(245,158,11,0.1)'},{label:'Completed',value:cc,icon:CheckSquare,color:'#00F5A0',bg:'rgba(0,245,160,0.1)'},{label:'Progress',value:`${pct}%`,icon:TrendingUp,color:'#6C5CE7',bg:'rgba(108,92,231,0.1)'}].map(({label,value,icon:Icon,color,bg})=>(
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{background:bg,border:`1px solid ${color}20`}}><Icon size={15} style={{color}}/></div>
            <div><p className="text-lg font-bold text-white leading-none">{value}</p><p className="text-[11px] text-white/30 mt-0.5">{label}</p></div>
          </div>
        ))}
      </div>
      {items.length>0&&<div className="mb-6"><div className="flex justify-between text-xs text-white/30 mb-2"><span>Overall progress</span><span>{pct}%</span></div><div className="h-2 bg-white/[0.05] rounded-full overflow-hidden"><motion.div className="h-full bg-neon rounded-full" initial={{width:0}} animate={{width:`${pct}%`}} transition={{duration:0.8,ease:'easeOut'}}/></div></div>}
      <div className="flex gap-1 p-1 rounded-xl glass border border-white/[0.06] w-fit mb-5">
        {['all','pending','completed'].map((f)=>(
          <button key={f} onClick={()=>setFilter(f)} className={`px-4 py-1.5 text-sm font-medium rounded-lg capitalize transition-all ${filter===f?'bg-volt text-white':'text-white/40 hover:text-white/70'}`}>
            {f}{f!=='all'&&<span className="ml-1 opacity-60 text-xs">{f==='pending'?pc:cc}</span>}
          </button>
        ))}
      </div>
      {loading?<div className="flex justify-center py-16"><Spinner size={26}/></div>:filtered.length===0?<EmptyState icon={CheckSquare} title={filter==='completed'?'No completed items':'No pending items'} desc={filter==='pending'?'All caught up! Process more meetings to extract tasks.':'Complete some items to see them here.'}/>:(
        <AnimatePresence initial={false}><div className="space-y-2">
          {filtered.map((item,i)=>(
            <motion.div key={item.id} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:10}} transition={{delay:i*0.03}}
              className={`card p-4 flex items-start gap-3 transition-opacity ${item.status==='completed'?'opacity-60':''}`}>
              <button onClick={()=>toggle(item)} disabled={toggling===item.id} className="mt-0.5 shrink-0 text-white/30 hover:text-neon transition-colors">
                {toggling===item.id?<Spinner size={16}/>:item.status==='completed'?<CheckSquare size={17} className="text-neon"/>:<Square size={17}/>}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium leading-snug ${item.status==='completed'?'line-through text-white/40':'text-white/85'}`}>{item.task}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  {item.person&&item.person!=='null'&&<span className="badge glass border-white/[0.08] text-white/40 text-[10px]">👤 {item.person}</span>}
                  {item.deadline&&item.deadline!=='null'&&<span className="badge bg-amber/10 text-amber border-amber/20 text-[10px]">📅 {item.deadline}</span>}
                  {item.priority&&<span className={`badge text-[10px] border ${PMAP[item.priority]||PMAP.medium}`}>{item.priority}</span>}
                  {item.meeting&&<Link to={`/meetings/${item.meeting.id}`} className="text-[10px] text-white/25 hover:text-volt/70 transition-colors">↗ {item.meeting.title}</Link>}
                </div>
              </div>
              <span className="text-[10px] text-white/20 shrink-0 mt-0.5">{timeAgo(item.created_at)}</span>
            </motion.div>
          ))}
        </div></AnimatePresence>
      )}
    </div>
  );
}
