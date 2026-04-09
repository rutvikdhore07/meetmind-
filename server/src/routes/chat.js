import { Router } from 'express';
import { sendMessage, getHistory, clearHistory } from '../controllers/chatController.js';
const r = Router();
r.post('/', sendMessage); r.get('/:meetingId', getHistory); r.delete('/:meetingId', clearHistory);
export default r;
