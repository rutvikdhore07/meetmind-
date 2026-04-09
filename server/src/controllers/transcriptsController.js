// server/src/controllers/transcriptsController.js
import supabase from '../config/supabase.js';
import { analyzeMeeting } from '../services/aiService.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const getTranscript = async (req, res, next) => {
  try {
    const { meetingId } = req.params;
    const { data, error } = await supabase
      .from('transcripts')
      .select('*')
      .eq('meeting_id', meetingId)
      .single();
    if (error || !data) throw new AppError('Transcript not found', 404);
    ok(res, data);
  } catch (e) { next(e); }
};

export const regenerate = async (req, res, next) => {
  try {
    const { meetingId } = req.params;
    const { data: t, error } = await supabase
      .from('transcripts')
      .select('*')
      .eq('meeting_id', meetingId)
      .single();
    if (error || !t) throw new AppError('Transcript not found', 404);

    const analysis = await analyzeMeeting({ transcript: t.raw_text, ocrText: t.ocr_text });

    const { data: updated } = await supabase
      .from('transcripts')
      .update({
        summary: analysis.summary, long_summary: analysis.longSummary,
        key_points: analysis.keyPoints, action_items: analysis.actionItems,
        decisions: analysis.decisions, sentiment: analysis.sentiment,
      })
      .eq('meeting_id', meetingId)
      .select()
      .single();

    ok(res, updated, 'Insights regenerated');
  } catch (e) { next(e); }
};
