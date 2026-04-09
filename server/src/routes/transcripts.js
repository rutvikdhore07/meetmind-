// server/src/routes/transcripts.js
import { Router } from 'express';
import { getTranscript, regenerate } from '../controllers/transcriptsController.js';
const r = Router();
r.get('/:meetingId', getTranscript);
r.post('/:meetingId/regenerate', regenerate);
export default r;
