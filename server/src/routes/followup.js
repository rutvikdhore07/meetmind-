import { Router } from 'express';
import { generateFollowUpMessage } from '../controllers/followupController.js';
const r = Router(); r.post('/:meetingId', generateFollowUpMessage); export default r;
