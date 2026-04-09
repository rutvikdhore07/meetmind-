// server/src/services/aiService.js
import { geminiModel } from '../config/gemini.js';

const clean = (s) => s.replace(/^```json\s*/i,'').replace(/^```\s*/i,'').replace(/\s*```$/i,'').trim();
const parseJSON = (raw, fb) => { try { return JSON.parse(clean(raw)); } catch { return fb; } };

/**
 * Sanitize chat history for Gemini:
 * - Convert "assistant" → "model"
 * - Remove consecutive duplicate roles
 * - Remove leading "model" entry
 */
function sanitizeHistory(history) {
  // Step 1: convert roles
  const mapped = history.map((m) => ({
    role:  m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content || m.parts?.[0]?.text || '' }],
  }));

  // Step 2: remove consecutive duplicates
  const deduped = mapped.filter((msg, i) => i === 0 || msg.role !== mapped[i - 1].role);

  // Step 3: ensure starts with "user"
  while (deduped.length > 0 && deduped[0].role === 'model') {
    deduped.shift();
  }

  return deduped;
}

export const analyzeMeeting = async ({ transcript = '', ocrText = '' }) => {
  const combined = [
    transcript && `[AUDIO TRANSCRIPT]\n${transcript}`,
    ocrText    && `[SCREEN TEXT]\n${ocrText}`,
  ].filter(Boolean).join('\n\n');
  if (!combined.trim()) throw new Error('No content to analyze');

  const prompt = `You are an expert meeting analyst. Return ONLY valid JSON — no markdown, no explanation.

{
  "title": "concise meeting title max 8 words",
  "summary": "2-3 sentence executive summary",
  "longSummary": "detailed paragraph covering all topics",
  "keyPoints": ["point 1", "point 2"],
  "actionItems": [{"person":"name or Team","task":"task","deadline":"deadline or null","priority":"high|medium|low"}],
  "decisions": ["decision 1"],
  "topics": ["topic 1", "topic 2"],
  "sentiment": "positive|neutral|negative",
  "keywords": ["word1","word2","word3","word4","word5"],
  "coachFeedback": {
    "communicationStyle": "brief description",
    "strengths": ["strength 1"],
    "suggestions": ["suggestion 1"],
    "fillerWords": ["um","uh"],
    "pace": "slow|normal|fast"
  }
}

Meeting content:\n${combined}`;

  const result = await geminiModel.generateContent(prompt);
  const parsed = parseJSON(result.response.text().trim(), null);
  if (!parsed) return {
    title:'Meeting', summary:'Analysis unavailable.', longSummary:transcript.slice(0,400),
    keyPoints:[], actionItems:[], decisions:[], topics:[], sentiment:'neutral', keywords:[], coachFeedback:null,
  };
  return {
    title:        parsed.title        || 'Meeting',
    summary:      parsed.summary      || '',
    longSummary:  parsed.longSummary  || '',
    keyPoints:    Array.isArray(parsed.keyPoints)   ? parsed.keyPoints   : [],
    actionItems:  Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
    decisions:    Array.isArray(parsed.decisions)   ? parsed.decisions   : [],
    topics:       Array.isArray(parsed.topics)      ? parsed.topics      : [],
    keywords:     Array.isArray(parsed.keywords)    ? parsed.keywords    : [],
    sentiment:    ['positive','neutral','negative'].includes(parsed.sentiment) ? parsed.sentiment : 'neutral',
    coachFeedback: parsed.coachFeedback || null,
  };
};

export const chatWithMeeting = async ({ transcript, ocrText, question, history = [] }) => {
  const ctx = [transcript && `[TRANSCRIPT]\n${transcript}`, ocrText && `[SCREEN TEXT]\n${ocrText}`]
    .filter(Boolean).join('\n\n');

  const chat = geminiModel.startChat({
    history: [
      { role:'user',  parts:[{text:`You are a smart meeting assistant. Answer questions based ONLY on this content. Be concise.\n\n${ctx}`}] },
      { role:'model', parts:[{text:'Understood. I have reviewed the meeting content. What would you like to know?'}] },
      ...sanitizeHistory(history),
    ],
    generationConfig: { maxOutputTokens:800, temperature:0.3 },
  });
  const result = await chat.sendMessage(question);
  return result.response.text().trim();
};

export const chatWithKnowledgeBase = async ({ allTranscripts, question, history = [] }) => {
  const ctx = allTranscripts
    .map((t,i) => `[Meeting ${i+1}: "${t.title}" — ${t.date}]\n${t.text}`)
    .join('\n\n---\n\n');

  const chat = geminiModel.startChat({
    history: [
      { role:'user',  parts:[{text:`You are a knowledge base assistant. Synthesize information across all meetings and cite which meeting each piece comes from.\n\nMeeting records:\n${ctx}`}] },
      { role:'model', parts:[{text:'I have access to all your meeting records. What would you like to know?'}] },
      ...sanitizeHistory(history),
    ],
    generationConfig: { maxOutputTokens:1000, temperature:0.3 },
  });
  const result = await chat.sendMessage(question);
  return result.response.text().trim();
};

export const generateFollowUp = async ({ transcript, summary, actionItems, format }) => {
  const fmts = {
    email:    'a professional follow-up email with subject line, key decisions, action items, and closing',
    whatsapp: 'a concise WhatsApp message (max 200 words) with emojis summarizing key points and next steps',
    slack:    'a Slack message using markdown (*bold*, bullet points) with summary and action items',
  };

  const prompt = `Generate ${fmts[format]||fmts.email}. Return ONLY the message text, ready to send.
Summary: ${summary}
Actions: ${JSON.stringify(actionItems)}
Context: ${(transcript||'').slice(0,600)}`;

  try {
    const result = await geminiModel.generateContent(prompt);
    return result.response.text().trim();
  } catch (err) {
    // ✅ HANDLE QUOTA ERROR
    if (err.message?.includes('429')) {
      return "⚠️ Daily AI limit reached. Please try again tomorrow.";
    }

    // optional fallback
    console.error("Follow-up error:", err.message);
    return "⚠️ Unable to generate message right now.";
  }
};