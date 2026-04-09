import{useEffect,useState}from'react';import{Link}from'react-router-dom';import{motion}from'framer-motion';import{Mic,Brain,CheckSquare,TrendingUp,Plus,ArrowRight,Zap}from'lucide-react';import{AreaChart,Area,XAxis,Tooltip,ResponsiveContainer}from'recharts';import{meetingsApi}from'../services/api.js';import useMeetingsStore from'../store/meetingsStore.js';import useAuthStore from'../store/authStore.js';import MeetingCard from'../components/ui/MeetingCard.jsx';import Spinner from'../components/ui/Spinner.jsx';import EmptyState from'../components/ui/EmptyState.jsx';import{usePolling}from'../hooks/usePolling.js';
const fa=(i)=>({initial:{opacity:0,y:18},animate:{opacity:1,y:0},transition:{delay:i*0.07,duration:0.45,ease:[0.16,1,0.3,1]}});
export default function Dashboard(){
  const{meetings,loading,fetch}=useMeetingsStore();const{user}=useAuthStore();
  const[stats,setStats]=useState(null);const[sl,setSl]=useState(true);
  useEffect(()=>{fetch();loadStats();},[]);
  const hasP=meetings.some((m)=>m.status==='processing'||m.status==='pending');
  usePolling(()=>fetch(),5000,hasP);
  const loadStats=async()=>{try{const r=await meetingsApi.stats();setStats(r.data.data);}catch{}finally{setSl(false);}};
  const name=user?.user_metadata?.full_name?.split(' ')[0]||'there';
  const chartData=stats?.weeklyActivity?.map((d)=>({day:new Date(d.date).toLocaleDateString('en',{weekday:'short'}),meetings:d.count}))||[];
  const SC=[{label:'Total Meetings',value:stats?.total??'—',icon:Brain,color:'#6C5CE7',bg:'rgba(108,92,231,0.1)'},{label:'Analyzed',value:stats?.completed??'—',icon:Zap,color:'#00F5A0',bg:'rgba(0,245,160,0.1)'},{label:'Action Items',value:stats?.totalActions??'—',icon:CheckSquare,color:'#F59E0B',bg:'rgba(245,158,11,0.1)'},{label:'Productivity',value:stats?`${stats.productivity}%`:'—',icon:TrendingUp,color:'#38BDF8',bg:'rgba(56,189,248,0.1)'}];
  return(
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-start justify-between mb-8 gap-4">
        <div><motion.h1 {...fa(0)} className="text-2xl font-bold text-white mb-1">Good to see you, {name} 👋</motion.h1><motion.p {...fa(0.05)} className="text-sm text-white/35">{stats?.total??0} meetings · {stats?.completed??0} analyzed</motion.p></div>
        <motion.div {...fa(0.1)}><Link to="/record" className="btn-neon"><Plus size={15}/>New Recording</Link></motion.div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {SC.map(({label,value,icon:Icon,color,bg},i)=>(
          <motion.div key={label} {...fa(i*0.06)} className="card p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{background:bg,border:`1px solid ${color}20`}}><Icon size={17} style={{color}}/></div>
            <div><p className="text-xl font-bold text-white leading-none">{sl?<span className="inline-block w-6 h-4 bg-white/10 rounded animate-pulse"/>:value}</p><p className="text-[11px] text-white/30 mt-0.5">{label}</p></div>
          </motion.div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        <motion.div {...fa(0.2)} className="card p-5 lg:col-span-2">
          <p className="section-label mb-4">Weekly Activity</p>
          {chartData.length>0?(
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={chartData} margin={{top:0,right:0,left:-20,bottom:0}}>
                <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6C5CE7" stopOpacity={0.4}/><stop offset="100%" stopColor="#6C5CE7" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="day" tick={{fill:'rgba(255,255,255,0.3)',fontSize:11}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{background:'rgba(12,17,32,0.95)',border:'1px solid rgba(255,255,255,0.08)',borderRadius:'10px',fontSize:'12px',color:'#fff'}} cursor={{stroke:'rgba(108,92,231,0.3)'}}/>
                <Area type="monotone" dataKey="meetings" stroke="#6C5CE7" strokeWidth={2} fill="url(#cg)" dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          ):<div className="h-[120px] flex items-center justify-center"><p className="text-sm text-white/25">Record your first meeting to see activity</p></div>}
        </motion.div>
        <motion.div {...fa(0.25)} className="card p-5 flex flex-col gap-3">
          <p className="section-label mb-1">Quick Actions</p>
          {[{to:'/record',icon:Mic,label:'Start Recording',color:'#00F5A0'},{to:'/actions',icon:CheckSquare,label:'Action Items',color:'#F59E0B'},{to:'/knowledge',icon:Brain,label:'Knowledge Base',color:'#6C5CE7'}].map(({to,icon:Icon,label,color})=>(
            <Link key={to} to={to} className="flex items-center gap-3 px-3 py-2.5 rounded-xl glass-hover text-sm font-medium text-white/70 hover:text-white transition-all">
              <Icon size={15} style={{color}}/>{label}<ArrowRight size={13} className="ml-auto text-white/20"/>
            </Link>
          ))}
        </motion.div>
      </div>
      <div className="flex items-center justify-between mb-4"><p className="section-label">Recent Meetings</p>{meetings.length>6&&<span className="text-xs text-white/30">{meetings.length} total</span>}</div>
      {loading&&meetings.length===0?<div className="flex justify-center py-16"><Spinner size={26}/></div>:meetings.length===0?<EmptyState icon={Brain} title="No meetings yet" desc="Record your first meeting to get intelligent insights" action={<Link to="/record" className="btn-neon"><Mic size={15}/>Start Recording</Link>}/>:<div className="grid grid-cols-1 md:grid-cols-2 gap-4">{meetings.slice(0,8).map((m,i)=><MeetingCard key={m.id} meeting={m} index={i}/>)}</div>}
    </div>
  );
}
