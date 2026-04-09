import { Router } from 'express';
import { listActionItems, updateActionItem, syncActionItems } from '../controllers/actionItemsController.js';
const r = Router();
r.get('/', listActionItems); r.patch('/:id', updateActionItem); r.post('/sync/:meetingId', syncActionItems);
export default r;
