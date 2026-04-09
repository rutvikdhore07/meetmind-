// server/src/config/groq.js
// Groq provides FREE Whisper transcription — get your key at console.groq.com
import Groq from 'groq-sdk';

if (!process.env.GROQ_API_KEY) {
  console.warn('⚠️  GROQ_API_KEY not set — transcription will fail. Get a free key at console.groq.com');
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
export default groq;
