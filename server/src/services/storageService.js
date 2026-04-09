// server/src/services/storageService.js
import supabase from '../config/supabase.js';
import { v4 as uuid } from 'uuid';
import path from 'path';

const AUDIO_BUCKET = 'audio';
const SCREENSHOTS_BUCKET = 'screenshots';

/**
 * Upload a buffer to Supabase Storage
 */
export const uploadBuffer = async (bucket, buffer, originalName, contentType) => {
  const ext  = path.extname(originalName) || '.bin';
  const key  = `${uuid()}${ext}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(key, buffer, { contentType, upsert: false });

  if (error) throw new Error(`Storage upload failed: ${error.message}`);

  const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(key);
  return { key, publicUrl };
};

export const uploadAudio = (buffer, name, type) =>
  uploadBuffer(AUDIO_BUCKET, buffer, name, type);

export const uploadScreenshot = (buffer, name) =>
  uploadBuffer(SCREENSHOTS_BUCKET, buffer, name, 'image/png');

export const deleteFile = async (bucket, key) => {
  const { error } = await supabase.storage.from(bucket).remove([key]);
  if (error) console.warn('Storage delete warning:', error.message);
};
