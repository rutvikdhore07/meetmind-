// server/src/controllers/uploadController.js
import supabase from '../config/supabase.js';
import { uploadAudio } from '../services/storageService.js';
import { transcribeBuffer } from '../services/transcriptionService.js';
import { analyzeMeeting } from '../services/aiService.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const handleAudioUpload = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('No audio file', 400);
    const { meetingId, title } = req.body;

    // Save to Supabase Storage
    const { publicUrl, key } = await uploadAudio(
      req.file.buffer,
      req.file.originalname || 'audio.webm',
      req.file.mimetype || 'audio/webm'
    );

    // Update or create meeting record
    let meetingRecord;
    if (meetingId) {
      const { data, error } = await supabase
        .from('meetings')
        .update({ audio_url: publicUrl, audio_key: key, status: 'processing', ...(title && { title }) })
        .eq('id', meetingId)
        .eq('user_id', req.user.id)
        .select()
        .single();
      if (error) throw new AppError(error.message);
      meetingRecord = data;
    } else {
      const { data, error } = await supabase
        .from('meetings')
        .insert({
          title: title || `Meeting ${new Date().toLocaleDateString()}`,
          audio_url: publicUrl,
          audio_key: key,
          status: 'processing',
          user_id: req.user.id,
        })
        .select()
        .single();
      if (error) throw new AppError(error.message);
      meetingRecord = data;
    }

    ok(res, { meeting: meetingRecord }, 'Uploaded. Processing started.', 201);

    // Async processing — do not await in request
    processAudio(meetingRecord.id, req.file.buffer, req.user.id).catch((e) =>
      console.error(`❌ Processing error for ${meetingRecord.id}:`, e.message)
    );
  } catch (e) { next(e); }
};

async function processAudio(meetingId, buffer, userId) {
  console.log(`\n🎙️  Transcribing meeting ${meetingId}…`);
  let rawText = '';

  try {
    rawText = await transcribeBuffer(buffer);
    console.log(`✅ Transcription done — ${rawText.length} chars`);
  } catch (e) {
    console.error('Transcription failed:', e.message);
    await supabase.from('meetings').update({ status: 'failed' }).eq('id', meetingId);
    return;
  }

  // Fetch any OCR text already saved from screenshots
  const { data: ssRows } = await supabase
    .from('screenshots')
    .select('ocr_text')
    .eq('meeting_id', meetingId);
  const ocrText = (ssRows || []).map((r) => r.ocr_text).filter(Boolean).join('\n');

  console.log(`🧠 Analyzing with AI…`);
  let analysis;
  try {
    analysis = await analyzeMeeting({ transcript: rawText, ocrText });
  } catch (e) {
    console.error('AI analysis failed:', e.message);
    analysis = {
      title: 'Meeting', summary: 'AI analysis unavailable.', longSummary: '',
      keyPoints: [], actionItems: [], decisions: [], sentiment: 'neutral',
    };
  }

  // Upsert transcript
  await supabase.from('transcripts').upsert({
    meeting_id: meetingId,
    raw_text: rawText,
    ocr_text: ocrText || null,
    summary: analysis.summary,
    long_summary: analysis.longSummary,
    key_points: analysis.keyPoints,
    action_items: analysis.actionItems,
    decisions: analysis.decisions,
    sentiment: analysis.sentiment,
  }, { onConflict: 'meeting_id' });

  // Update meeting title + status
  await supabase.from('meetings')
    .update({ title: analysis.title, status: 'completed' })
    .eq('id', meetingId);

  console.log(`🎉 Meeting ${meetingId} complete!\n`);
}

export const reprocess = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: meeting, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !meeting) throw new AppError('Meeting not found', 404);
    if (!meeting.audio_url) throw new AppError('No audio file attached', 400);

    await supabase.from('meetings').update({ status: 'processing' }).eq('id', id);

    // Download audio from storage
    const audioKey = meeting.audio_key;
    const { data: fileData, error: dlErr } = await supabase.storage
      .from('audio')
      .download(audioKey);
    if (dlErr) throw new AppError('Could not download audio: ' + dlErr.message);

    const buffer = Buffer.from(await fileData.arrayBuffer());
    ok(res, { meeting }, 'Reprocessing started');

    processAudio(id, buffer, req.user.id).catch((e) =>
      console.error(`❌ Reprocess error ${id}:`, e.message)
    );
  } catch (e) { next(e); }
};
