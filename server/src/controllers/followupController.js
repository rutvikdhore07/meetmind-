import supabase from '../config/supabase.js';
import { generateFollowUp } from '../services/aiService.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const generateFollowUpMessage = async (req, res, next) => {
  try {
    const {meetingId}=req.params;const{format='email'}=req.body;
    const {data:meeting,error}=await supabase.from('meetings')
      .select('*,transcripts(*)').eq('id',meetingId).eq('user_id',req.user.id).single();
    if (error||!meeting) throw new AppError('Meeting not found',404);
    if (!meeting.transcripts) throw new AppError('No transcript available',400);
    const text=await generateFollowUp({transcript:meeting.transcripts.raw_text,summary:meeting.transcripts.summary,actionItems:meeting.transcripts.action_items||[],format});
    ok(res,{format,text,meetingTitle:meeting.title});
  } catch(e){next(e);}
};
