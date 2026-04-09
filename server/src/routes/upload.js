// server/src/routes/upload.js
import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { handleAudioUpload, reprocess } from '../controllers/uploadController.js';
const r = Router();
r.post('/', upload.single('audio'), handleAudioUpload);
r.post('/reprocess/:id', reprocess);
export default r;
