// server/src/routes/screenshots.js
import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { saveScreenshot, getScreenshots } from '../controllers/screenshotsController.js';
const r = Router();
r.post('/', upload.single('image'), saveScreenshot);
r.get('/:meetingId', getScreenshots);
export default r;
