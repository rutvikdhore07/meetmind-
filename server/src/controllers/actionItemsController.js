import supabase from '../config/supabase.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const listActionItems = async (req, res, next) => {
  try {
    const {status,meetingId}=req.query;
    const {data:meetings}=await supabase.from('meetings').select('id,title,created_at').eq('user_id',req.user.id);
    if (!meetings?.length) return ok(res,[]);
    const mids=meetingId?[meetingId]:meetings.map((m)=>m.id);
    const {data:rows,error}=await supabase.from('action_item_states')
      .select('*').in('meeting_id',mids).order('created_at',{ascending:false});
    if (error) throw new AppError(error.message);
    const mm=Object.fromEntries(meetings.map((m)=>[m.id,m]));
    ok(res,(rows||[]).filter((r)=>!status||r.status===status).map((r)=>({...r,meeting:mm[r.meeting_id]||null})));
  } catch(e){next(e);}
};

export const updateActionItem = async (req, res, next) => {
  try {
    const {id}=req.params;const{status}=req.body;
    if (!['pending','completed'].includes(status)) throw new AppError('Invalid status',400);
    const {data,error}=await supabase.from('action_item_states')
      .update({status,updated_at:new Date().toISOString()}).eq('id',id).select().single();
    if (error) throw new AppError(error.message);
    ok(res,data);
  } catch(e){next(e);}
};

export const syncActionItems = async (req, res, next) => {
  try {
    const {meetingId}=req.params;
    const {data:t}=await supabase.from('transcripts').select('action_items').eq('meeting_id',meetingId).single();
    if (!t?.action_items?.length) return ok(res,[]);
    const {data:existing}=await supabase.from('action_item_states').select('task').eq('meeting_id',meetingId);
    const et=new Set((existing||[]).map((r)=>r.task));
    const newItems=t.action_items
      .map((item,i)=>({meeting_id:meetingId,task:item.task,person:item.person||'Team',deadline:item.deadline||null,priority:item.priority||'medium',status:'pending',sort_order:i}))
      .filter((i)=>!et.has(i.task));
    if (newItems.length){const{error}=await supabase.from('action_item_states').insert(newItems);if(error)throw new AppError(error.message);}
    const {data:all}=await supabase.from('action_item_states').select('*').eq('meeting_id',meetingId).order('sort_order');
    ok(res,all||[]);
  } catch(e){next(e);}
};
