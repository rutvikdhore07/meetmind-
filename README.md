# 🧠 MeetMind v3.0 — AI Meeting Intelligence Platform

A production-ready SaaS that records meetings, transcribes with Whisper, generates AI analysis, tracks action items, and lets you chat with your entire meeting history — built with React, Node.js, and Supabase. **100% free AI APIs.**

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🎙 Recording | Microphone-only or Screen+Audio (Chrome/Edge) |
| 📸 Screenshots | Auto-capture every 8s with Tesseract OCR |
| 🔤 Transcription | Groq Whisper large-v3 (FREE — 2hrs/day) |
| 🧠 Analysis | Summary, key points, decisions, topics, keywords |
| 📋 Action Items | Structured tasks with owner, deadline, priority |
| 💬 Communication Coach | Style analysis, filler words, pace, suggestions |
| ✅ Action Tracker | Mark items done/pending across all meetings |
| 🔍 Global Search | Search meetings and transcripts instantly |
| 📚 Knowledge Base | Chat across ALL meetings simultaneously |
| 📨 Follow-up Generator | Email, Slack, WhatsApp messages in one click |
| 📊 Dashboard | Weekly activity chart, productivity score |
| 🔐 Auth | Supabase Auth (email/password, JWT) |

---

## 🚀 Quick Start

### Step 1 — Supabase Setup
1. Create project at [supabase.com](https://supabase.com)
2. **SQL Editor** → Run `shared/supabase_schema.sql`
3. **Storage** → New buckets: `audio` (Public ✅) and `screenshots` (Public ✅)

### Step 2 — Get Free API Keys
- **Groq** (transcription): [console.groq.com](https://console.groq.com) → free signup → API Keys
- **Gemini** (AI analysis): [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) → free

### Step 3 — Server
```bash
cd server
npm install
# Edit .env → set GROQ_API_KEY and GEMINI_API_KEY
npm run dev   # http://localhost:5000
```

### Step 4 — Client
```bash
cd client
npm install
npm run dev   # http://localhost:5173
```

---

## 🔑 Environment Variables

### server/.env
```
PORT=5000
GROQ_API_KEY=gsk_...          # FREE at console.groq.com
GEMINI_API_KEY=AIzaSy...       # FREE at aistudio.google.com
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...    # service_role key (server only)
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### client/.env
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...  # anon/public key
VITE_API_URL=http://localhost:5000
```

---

## 🌐 Deployment

### Backend → Railway
1. Push to GitHub
2. [railway.app](https://railway.app) → New Project → GitHub repo
3. Root directory: `server` | Start: `node src/index.js`
4. Add all env vars from server/.env

### Frontend → Vercel
1. [vercel.com](https://vercel.com) → New Project → GitHub repo
2. Root directory: `client` | Framework: Vite (auto-detected)
3. Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` (Railway URL)

---

## 📡 API Reference

```
GET  /api/health
GET  /api/meetings                 ?search=&limit=&offset=
GET  /api/meetings/stats
GET  /api/meetings/:id
POST /api/meetings
PATCH /api/meetings/:id
DELETE /api/meetings/:id
POST /api/upload                   multipart: audio
POST /api/upload/reprocess/:id
GET  /api/transcripts/:meetingId
POST /api/transcripts/:meetingId/regenerate
POST /api/screenshots              multipart: image
GET  /api/screenshots/:meetingId
POST /api/chat                     {meetingId?, question, mode: 'single'|'knowledge'}
GET  /api/chat/:meetingId
DELETE /api/chat/:meetingId
GET  /api/action-items             ?status=&meetingId=
PATCH /api/action-items/:id        {status: 'pending'|'completed'}
POST /api/action-items/sync/:meetingId
GET  /api/search                   ?q=
POST /api/followup/:meetingId      {format: 'email'|'slack'|'whatsapp'}
```

All routes require `Authorization: Bearer <supabase_jwt>`

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Zustand, Recharts |
| Backend | Node.js, Express |
| Transcription | Groq Whisper large-v3 (FREE) |
| AI Analysis | Google Gemini 1.5 Flash (FREE) |
| OCR | Tesseract.js (client-side) |
| Auth + DB + Storage | Supabase |
