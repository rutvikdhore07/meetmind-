import supabase from '../config/supabase.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const list = async (req, res, next) => {
  try {
    const { search, limit=20, offset=0 } = req.query;
    let q = supabase.from('meetings')
      .select('*, transcripts(summary,key_points,action_items,sentiment,topics,keywords)')
      .eq('user_id', req.user.id).order('created_at',{ascending:false}).range(+offset,+offset+ +limit-1);
    if (search) q = q.ilike('title', `%${search}%`);
    const { data, error } = await q;
    if (error) throw new AppError(error.message);
    ok(res, { meetings: data||[], total: data?.length||0 });
  } catch(e){next(e);}
};

export const getOne = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('meetings')
      .select('*, transcripts(*)')
      .eq('id', req.params.id).eq('user_id', req.user.id).single();
    if (error||!data) throw new AppError('Meeting not found',404);
    ok(res, data);
  } catch(e){next(e);}
};

export const create = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!title) throw new AppError('Title required',400);
    const { data, error } = await supabase.from('meetings')
      .insert({title,description,user_id:req.user.id,status:'pending'}).select().single();
    if (error) throw new AppError(error.message);
    ok(res,data,'Created',201);
  } catch(e){next(e);}
};

export const update = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('meetings')
      .update(req.body).eq('id',req.params.id).eq('user_id',req.user.id).select().single();
    if (error) throw new AppError(error.message);
    ok(res,data);
  } catch(e){next(e);}
};

export const remove = async (req, res, next) => {
  try {
    const { error } = await supabase.from('meetings')
      .delete().eq('id',req.params.id).eq('user_id',req.user.id);
    if (error) throw new AppError(error.message);
    ok(res,null,'Deleted');
  } catch(e){next(e);}
};

export const getStats = async (req, res, next) => {
  try {
    const { data: meetings, error } = await supabase.from('meetings')
      .select('id,created_at,status,transcripts(action_items,sentiment)')
      .eq('user_id',req.user.id).order('created_at',{ascending:false});
    if (error) throw new AppError(error.message);
    const all = meetings||[];
    const now = Date.now();
    const wk = {};
    for(let i=6;i>=0;i--){const d=new Date(now-i*86400000);wk[d.toISOString().slice(0,10)]=0;}
    all.filter((m)=>new Date(m.created_at).getTime()>now-7*86400000)
       .forEach((m)=>{const k=m.created_at.slice(0,10);if(k in wk)wk[k]++;});
    const weeklyActivity = Object.entries(wk).map(([date,count])=>({date,count}));
    const completed    = all.filter((m)=>m.status==='completed').length;
    const totalActions = all.reduce((a,m)=>a+(m.transcripts?.action_items?.length||0),0);
    const sentiments   = all.map((m)=>m.transcripts?.sentiment).filter(Boolean);
    const productivity = sentiments.length ? Math.round(sentiments.filter((s)=>s==='positive').length/sentiments.length*100) : 0;
    ok(res,{total:all.length,completed,totalActions,productivity,weeklyActivity});
  } catch(e){next(e);}
};