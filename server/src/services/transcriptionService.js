// server/src/services/transcriptionService.js
// Uses Groq's FREE Whisper API — same model as OpenAI but completely free
// Free tier: 7,200 seconds/day (2 hours!) — get key at console.groq.com

import groq from '../config/groq.js';
import { writeFile, unlink } from 'fs/promises';
import { tmpdir } from 'os';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { createReadStream } from 'fs';

/**
 * Transcribe audio buffer using Groq's FREE Whisper API
 */
export const transcribeBuffer = async (buffer, filename = 'audio.webm') => {
  const ext     = path.extname(filename) || '.webm';
  const tmpPath = path.join(tmpdir(), `meetmind-${uuid()}${ext}`);

  try {
    await writeFile(tmpPath, buffer);

    const result = await groq.audio.transcriptions.create({
      file:            createReadStream(tmpPath),
      model:           'whisper-large-v3',
      response_format: 'text',
      language:        'en',
    });

    return typeof result === 'string' ? result : (result.text || '');
  } finally {
    await unlink(tmpPath).catch(() => {});
  }
};
