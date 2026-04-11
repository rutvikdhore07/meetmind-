import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import meetingsRouter    from './routes/meetings.js';
import uploadRouter      from './routes/upload.js';
import transcriptsRouter from './routes/transcripts.js';
import chatRouter        from './routes/chat.js';
import screenshotsRouter from './routes/screenshots.js';
import actionItemsRouter from './routes/actionItems.js';
import searchRouter      from './routes/search.js';
import followupRouter    from './routes/followup.js';
import { errorHandler }  from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { authMiddleware } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors({
  origin: (origin, callback) => {
    const allowed = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    if (!origin || origin.replace(/\/$/, '') === allowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(requestLogger);
app.get('/api/health', (_, res) => res.json({ status: 'ok', version: '3.0' }));
app.use('/api/meetings',     authMiddleware, meetingsRouter);
app.use('/api/upload',       authMiddleware, uploadRouter);
app.use('/api/transcripts',  authMiddleware, transcriptsRouter);
app.use('/api/chat',         authMiddleware, chatRouter);
app.use('/api/screenshots',  authMiddleware, screenshotsRouter);
app.use('/api/action-items', authMiddleware, actionItemsRouter);
app.use('/api/search',       authMiddleware, searchRouter);
app.use('/api/followup',     authMiddleware, followupRouter);
app.use((req, res) => res.status(404).json({ success: false, message: 'Not found' }));
app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`\n🧠 MeetMind v3.0 → http://localhost:${PORT}`);
  console.log(`   Transcription: ${process.env.GROQ_API_KEY   ? '✅' : '❌ GROQ_API_KEY missing'}`);
  console.log(`   Analysis:      ${process.env.GEMINI_API_KEY ? '✅' : '❌ GEMINI_API_KEY missing'}`);
  console.log(`   Supabase:      ${process.env.SUPABASE_URL   ? '✅' : '❌ SUPABASE_URL missing'}\n`);
});

if (process.env.NODE_ENV === 'production') {
  const SELF_URL = process.env.RENDER_EXTERNAL_URL || '';
  if (SELF_URL) {
    setInterval(async () => {
      try {
        await fetch(`${SELF_URL}/api/health`);
        console.log('💓 Keep-alive ping sent');
      } catch (_) {}
    }, 14 * 60 * 1000); // every 14 minutes
  }
}
