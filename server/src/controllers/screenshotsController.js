// server/src/controllers/screenshotsController.js
import supabase from '../config/supabase.js';
import { uploadScreenshot } from '../services/storageService.js';
import { ok } from '../utils/apiResponse.js';
import { AppError } from '../middleware/errorHandler.js';

export const saveScreenshot = async (req, res, next) => {
  try {
    const { meetingId, ocrText, capturedAt } = req.body;
    if (!req.file) throw new AppError('No image file', 400);
    if (!meetingId) throw new AppError('meetingId required', 400);

    const { publicUrl, key } = await uploadScreenshot(
      req.file.buffer,
      `screenshot-${Date.now()}.png`
    );

    const { data, error } = await supabase
      .from('screenshots')
      .insert({
        meeting_id: meetingId,
        image_url: publicUrl,
        image_key: key,
        ocr_text: ocrText || null,
        captured_at: capturedAt || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw new AppError(error.message);
    ok(res, data, 'Screenshot saved', 201);
  } catch (e) { next(e); }
};

export const getScreenshots = async (req, res, next) => {
  try {
    const { meetingId } = req.params;
    const { data, error } = await supabase
      .from('screenshots')
      .select('*')
      .eq('meeting_id', meetingId)
      .order('captured_at', { ascending: true });

    if (error) throw new AppError(error.message);
    ok(res, data);
  } catch (e) { next(e); }
};
