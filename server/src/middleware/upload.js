// server/src/middleware/upload.js
import multer from 'multer';
import { AppError } from './errorHandler.js';

// Use memory storage — we pipe to Supabase Storage, no disk needed
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['audio/webm','video/webm','audio/mp4','audio/mpeg',
    'audio/wav','audio/ogg','image/png','image/jpeg','image/webp','application/octet-stream'];
  if (allowed.includes(file.mimetype) ||
      file.originalname.match(/\.(webm|mp4|mp3|wav|ogg|m4a|png|jpg|jpeg|webp)$/i)) {
    cb(null, true);
  } else {
    cb(new AppError(`Unsupported file type: ${file.mimetype}`, 400), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 },
});
