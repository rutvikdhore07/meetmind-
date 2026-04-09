import supabase from '../config/supabase.js';
import { ok } from '../utils/apiResponse.js';

export const globalSearch = async (req, res, next) => {
  try {
    const q=(req.query.q||'').trim();
    if (!q||q.length<2) return ok(res,[]);
    const term=`%${q}%`;
    const {data:mh}=await supabase.from('meetings').select('id,title,created_at,status')
      .eq('user_id',req.user.id).ilike('title',term).limit(5);
    const {data:th}=await supabase.from('transcripts')
      .select('id,meeting_id,summary,raw_text').or(`summary.ilike.${term},raw_text.ilike.${term}`).limit(10);
    const hids=(th||[]).map((t)=>t.meeting_id);
    let hm=[];
    if (hids.length){const{data}=await supabase.from('meetings').select('id,title,created_at,status,user_id').in('id',hids).eq('user_id',req.user.id);hm=data||[];}
    const hmm=Object.fromEntries(hm.map((m)=>[m.id,m]));
    const results=[];
    for(const m of(mh||[])) results.push({type:'meeting',id:m.id,title:m.title,excerpt:null,date:m.created_at,status:m.status});
    for(const t of(th||[])){
      const mtg=hmm[t.meeting_id];if(!mtg)continue;
      const txt=t.summary||t.raw_text||'';
      const idx=txt.toLowerCase().indexOf(q.toLowerCase());
      const s=Math.max(0,idx-60),e=Math.min(txt.length,idx+120);
      const excerpt=(s>0?'…':'')+txt.slice(s,e)+(e<txt.length?'…':'');
      if(!results.find((r)=>r.id===mtg.id)) results.push({type:'transcript',id:mtg.id,title:mtg.title,excerpt,date:mtg.created_at,status:mtg.status});
    }
    results.sort((a,b)=>new Date(b.date)-new Date(a.date));
    ok(res,results.slice(0,15));
  } catch(e){next(e);}
};
