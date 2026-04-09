import supabase from '../config/supabase.js';
import { chatWithMeeting, chatWithKnowledgeBase } from '../services/aiService.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { meetingId, question, mode = 'single' } = req.body;
    if (!question?.trim()) throw new AppError('Question required', 400);

    if (mode === 'knowledge') {
      const { data: meetings } = await supabase
        .from('meetings')
        .select('id,title,created_at,transcripts(raw_text,summary)')
        .eq('user_id', req.user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(20);

      const allTranscripts = (meetings || [])
        .filter((m) => m.transcripts?.raw_text)
        .map((m) => ({
          title: m.title,
          date:  new Date(m.created_at).toLocaleDateString(),
          text:  m.transcripts.raw_text.slice(0, 1500),
        }));

      if (!allTranscripts.length) throw new AppError('No processed meetings found', 400);

      const vid = `knowledge-${req.user.id}`;

      const { data: hist } = await supabase
        .from('messages')
        .select('role,content')
        .eq('meeting_id', vid)
        .order('created_at', { ascending: false })
        .limit(10);

      const answer = await chatWithKnowledgeBase({
        allTranscripts,
        question: question.trim(),
        history:  (hist || []).reverse(),
      });

      // Save to knowledge thread — use try/catch, NOT .catch() (Supabase PromiseLike issue)
      try {
        await supabase.from('messages').insert([
          { meeting_id: vid, role: 'user',      content: question.trim() },
          { meeting_id: vid, role: 'assistant', content: answer },
        ]);
      } catch (_) { /* non-critical */ }

      return ok(res, {
        question: { role: 'user',      content: question.trim() },
        answer:   { role: 'assistant', content: answer },
        mode:     'knowledge',
      });
    }

    // ── Single meeting mode ───────────────────────────────────
    if (!meetingId) throw new AppError('meetingId required', 400);

    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*, transcripts(*)')
      .eq('id', meetingId)
      .eq('user_id', req.user.id)
      .single();

    if (error || !meeting) throw new AppError('Meeting not found', 404);
    if (!meeting.transcripts) throw new AppError('Transcript not ready', 400);

    const { data: hist } = await supabase
      .from('messages')
      .select('role,content')
      .eq('meeting_id', meetingId)
      .order('created_at', { ascending: false })
      .limit(20);

    const answer = await chatWithMeeting({
      transcript: meeting.transcripts.raw_text,
      ocrText:    meeting.transcripts.ocr_text,
      question:   question.trim(),
      history:    (hist || []).reverse(),
    });

    const { data: msgs } = await supabase
      .from('messages')
      .insert([
        { meeting_id: meetingId, role: 'user',      content: question.trim() },
        { meeting_id: meetingId, role: 'assistant', content: answer },
      ])
      .select();

    ok(res, { question: msgs?.[0], answer: msgs?.[1], mode: 'single' });

  } catch (e) { next(e); }
};

export const getHistory = async (req, res, next) => {
  try {
    const { meetingId } = req.params;
    const id = meetingId === 'knowledge' ? `knowledge-${req.user.id}` : meetingId;
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('meeting_id', id)
      .order('created_at', { ascending: true });
    if (error) throw new AppError(error.message);
    ok(res, data || []);
  } catch (e) { next(e); }
};

export const clearHistory = async (req, res, next) => {
  try {
    const { meetingId } = req.params;
    const id = meetingId === 'knowledge' ? `knowledge-${req.user.id}` : meetingId;
    await supabase.from('messages').delete().eq('meeting_id', id);
    ok(res, null, 'Cleared');
  } catch (e) { next(e); }
};