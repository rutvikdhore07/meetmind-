// src/pages/RecorderPage.jsx  — Fixed recording with mic-only + screen modes
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, Square, Upload, RotateCcw, Camera,
  Monitor, CheckCircle2, AlertCircle, Image,
  Headphones, Radio
} from 'lucide-react';
import { useRecorder } from '../hooks/useRecorder.js';
import useMeetingsStore from '../store/meetingsStore.js';
import UploadZone from '../components/ui/UploadZone.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { fmtDur } from '../utils/format.js';
import toast from 'react-hot-toast';

const RECORD_MODES = [
  {
    id:    'mic',
    label: 'Microphone Only',
    icon:  Mic,
    color: '#7C6FFF',
    bg:    'rgba(124,111,255,0.12)',
    desc:  'Record your voice — most reliable, works everywhere',
    recommended: true,
  },
  {
    id:    'screen',
    label: 'Screen + Audio',
    icon:  Monitor,
    color: '#4FFFA0',
    bg:    'rgba(79,255,160,0.10)',
    desc:  'Capture screen with system audio (Chrome/Edge only)',
    recommended: false,
  },
];

export default function RecorderPage() {
  const navigate = useNavigate();
  const { upload: uploadMeeting, uploading, uploadProgress } = useMeetingsStore();
  const {
    status, duration, audioBlob, audioUrl, screenshots, error, ocrProgress,
    start, stop, reset, processScreenshots,
  } = useRecorder();

  const [title,       setTitle]       = useState('');
  const [tab,         setTab]         = useState('record');
  const [uploadFile,  setUploadFile]  = useState(null);
  const [recordMode,  setRecordMode]  = useState('mic');
  const [withScreens, setWithScreens] = useState(false);
  const [processing,  setProcessing]  = useState(false);

  const handleStart = () => {
    start({ mode: recordMode, screenshots: withScreens && recordMode === 'screen' });
  };

  const handleSubmitRecording = async () => {
    if (!audioBlob) return;
    setProcessing(true);
    try {
      const ext  = audioBlob.type.includes('ogg') ? '.ogg' : '.webm';
      const file = new File([audioBlob], `recording-${Date.now()}${ext}`, { type: audioBlob.type });
      const meeting = await uploadMeeting(file, title || undefined);
      if (!meeting) { setProcessing(false); return; }

      if (screenshots.length > 0) {
        toast.loading('Running OCR on screenshots…', { id: 'ocr' });
        try {
          await processScreenshots(meeting.id);
          toast.success('Screenshots processed!', { id: 'ocr' });
        } catch {
          toast.dismiss('ocr');
        }
      }
      navigate(`/meetings/${meeting.id}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmitUpload = async () => {
    if (!uploadFile) { toast.error('Select a file first'); return; }
    const meeting = await uploadMeeting(uploadFile, title || undefined);
    if (meeting) navigate(`/meetings/${meeting.id}`);
  };

  const isRecording  = status === 'recording';
  const isStopped    = status === 'stopped';
  const isIdle       = status === 'idle';
  const isRequesting = status === 'requesting';

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">New Recording</h1>
        <p className="text-sm text-white/35">Capture your meeting with free AI transcription</p>
      </div>

      {/* Free AI badge */}
      <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon/[0.07] border border-neon/20 text-xs text-neon/80 mb-6">
        <span className="w-1.5 h-1.5 rounded-full bg-neon animate-pulse" />
        Powered by <strong>Groq Whisper</strong> (transcription) + <strong>Gemini 1.5 Flash</strong> (AI) — both 100% FREE
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl glass border border-white/[0.06] w-fit mb-6">
        {[{ id:'record', label:'🎙 Record' }, { id:'upload', label:'📁 Upload File' }].map(({ id, label }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              tab === id ? 'bg-electric text-white shadow-electric-sm' : 'text-white/40 hover:text-white/70'
            }`}>
            {label}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl border border-white/[0.08] p-6 space-y-5 shadow-glass">

        {/* Meeting title */}
        <div>
          <label className="block text-xs font-medium text-white/40 mb-1.5">
            Meeting Title <span className="text-white/20">(optional — AI auto-generates)</span>
          </label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Q4 Planning, Design Review…"
            className="input-dark" disabled={uploading || processing || isRecording} />
        </div>

        {/* ── RECORD TAB ── */}
        {tab === 'record' && (
          <>
            {/* Mode selector — only show when idle */}
            {isIdle && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-white/40">Recording Mode</p>
                <div className="grid grid-cols-1 gap-2">
                  {RECORD_MODES.map((m) => (
                    <button key={m.id} onClick={() => setRecordMode(m.id)}
                      className={`flex items-start gap-3 px-4 py-3.5 rounded-xl border text-left transition-all ${
                        recordMode === m.id
                          ? 'border-white/20 bg-white/[0.06]'
                          : 'border-white/[0.06] hover:border-white/10 hover:bg-white/[0.03]'
                      }`}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: m.bg, border: `1px solid ${m.color}25` }}>
                        <m.icon size={15} style={{ color: m.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white/80">{m.label}</span>
                          {m.recommended && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-neon/10 text-neon border border-neon/20">
                              Recommended
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/35 mt-0.5">{m.desc}</p>
                      </div>
                      <div className={`w-4 h-4 rounded-full border-2 mt-1 shrink-0 transition-all ${
                        recordMode === m.id ? 'border-electric bg-electric' : 'border-white/20'
                      }`} />
                    </button>
                  ))}
                </div>

                {/* Screenshots toggle (screen mode only) */}
                {recordMode === 'screen' && (
                  <button onClick={() => setWithScreens(!withScreens)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm transition-all ${
                      withScreens
                        ? 'border-neon/20 bg-neon/[0.05] text-white/80'
                        : 'border-white/[0.06] text-white/40 hover:border-white/10'
                    }`}>
                    <Camera size={15} className={withScreens ? 'text-neon' : 'text-white/30'} />
                    Capture screenshots every 8s (for OCR)
                    <span className={`ml-auto text-xs font-medium ${withScreens ? 'text-neon' : 'text-white/20'}`}>
                      {withScreens ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}

                {/* Screen mode warning */}
                {recordMode === 'screen' && (
                  <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/20 text-xs text-amber-400/80">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" />
                    Screen sharing requires Chrome or Edge. Firefox and Safari have limited support. If audio doesn't record, the video stream is still captured.
                  </div>
                )}
              </div>
            )}

            {/* Start button */}
            {isIdle && (
              <button onClick={handleStart} className="btn-neon w-full justify-center py-3 text-base">
                <Mic size={18} />
                {recordMode === 'mic' ? 'Start Microphone Recording' : 'Start Screen Recording'}
              </button>
            )}

            {/* Requesting */}
            {isRequesting && (
              <div className="flex flex-col items-center gap-3 py-8">
                <Spinner size={28} />
                <p className="text-sm text-white/50">
                  {recordMode === 'mic' ? 'Requesting microphone access…' : 'Waiting for screen share permission…'}
                </p>
                <p className="text-xs text-white/25">Allow access in the browser prompt above</p>
              </div>
            )}

            {/* Recording */}
            {isRecording && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-5 py-4">
                {/* Animated mic ring */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-red-500/15 border border-red-500/25 flex items-center justify-center"
                    style={{ animation: 'recordRing 1.5s ease-in-out infinite' }}>
                    <Mic size={30} className="text-red-400" />
                  </div>
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-ink-950 animate-pulse" />
                </div>

                {/* Timer */}
                <div className="text-center">
                  <p className="text-4xl font-mono font-bold text-white tabular-nums">{fmtDur(duration)}</p>
                  <p className="text-xs text-white/30 mt-1">
                    {recordMode === 'mic' ? '🎙 Microphone recording' : '🖥️ Screen recording'} in progress
                  </p>
                </div>

                {/* Animated waveform */}
                <div className="flex items-end gap-1 h-8">
                  {[3,5,7,5,4,6,8,5,3,6,7,4,5,8,6,4,3].map((h, i) => (
                    <div key={i} className="wave-bar w-1 rounded-full bg-neon/60"
                      style={{ height: `${h * 3}px`, animationDelay: `${i * 0.07}s` }} />
                  ))}
                </div>

                {screenshots.length > 0 && (
                  <p className="flex items-center gap-1.5 text-xs text-white/30">
                    <Image size={11} /> {screenshots.length} screenshot{screenshots.length !== 1 ? 's' : ''} captured
                  </p>
                )}

                <button onClick={stop}
                  className="flex items-center gap-2 px-6 py-3 bg-red-500/15 text-red-400 border border-red-500/25 rounded-xl font-medium text-sm hover:bg-red-500/25 active:scale-95 transition-all">
                  <Square size={14} fill="currentColor" /> Stop Recording
                </button>
              </motion.div>
            )}

            {/* Stopped */}
            {isStopped && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-neon bg-neon/[0.07] border border-neon/15 px-4 py-3 rounded-xl">
                  <CheckCircle2 size={15} />
                  Recording complete · {fmtDur(duration)}
                  {screenshots.length > 0 && (
                    <span className="ml-auto text-neon/50 text-xs">{screenshots.length} screenshots</span>
                  )}
                </div>

                {/* Audio preview */}
                {audioUrl && (
                  <div className="space-y-1.5">
                    <p className="text-xs text-white/30">Preview recording</p>
                    <audio src={audioUrl} controls
                      className="w-full rounded-lg" style={{ filter: 'invert(1) hue-rotate(180deg) brightness(0.9)' }} />
                  </div>
                )}

                {/* Screenshot previews */}
                {screenshots.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {screenshots.slice(0, 6).map((ss, i) => (
                      <img key={i} src={ss.url} alt={`Screenshot ${i+1}`}
                        className="h-14 w-auto rounded-lg border border-white/10 shrink-0 object-cover" />
                    ))}
                  </div>
                )}

                {/* OCR progress */}
                {processing && ocrProgress > 0 && ocrProgress < 100 && (
                  <div>
                    <div className="flex justify-between text-xs text-white/30 mb-1.5">
                      <span>Running OCR on screenshots…</span>
                      <span>{ocrProgress}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-electric rounded-full transition-all duration-300"
                        style={{ width: `${ocrProgress}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button onClick={reset} disabled={processing || uploading} className="btn-ghost flex-1 justify-center">
                    <RotateCcw size={14} /> Re-record
                  </button>
                  <button onClick={handleSubmitRecording} disabled={uploading || processing}
                    className="btn-neon flex-1 justify-center">
                    {(uploading || processing)
                      ? <><Spinner size={14} /> {uploading ? `Uploading ${uploadProgress}%` : 'Processing…'}</>
                      : <><Upload size={14} /> Process with AI</>
                    }
                  </button>
                </div>
              </motion.div>
            )}

            {/* Upload progress */}
            {uploading && (
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-neon rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }} />
              </div>
            )}

            {/* Error */}
            {error && (
              <motion.div initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }}
                className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Recording failed</p>
                  <p className="text-red-400/70 text-xs mt-0.5">{error}</p>
                  {error.includes('denied') && (
                    <p className="text-red-400/50 text-xs mt-1">
                      → Go to browser Settings → Privacy → Microphone / Camera and allow access for this site.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* ── UPLOAD TAB ── */}
        {tab === 'upload' && (
          <>
            <UploadZone onFile={setUploadFile} disabled={uploading} />
            {uploadFile && (
              <button onClick={handleSubmitUpload} disabled={uploading}
                className="btn-neon w-full justify-center py-3">
                {uploading
                  ? <><Spinner size={14} /> Uploading {uploadProgress}%…</>
                  : <><Upload size={15} /> Upload & Process with AI</>
                }
              </button>
            )}
            {uploading && (
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-neon rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Steps */}
      <div className="grid grid-cols-3 gap-3 mt-6">
        {[
          { n:'1', label:'Record or Upload', desc:'Mic, screen, or audio file' },
          { n:'2', label:'Groq Transcribes',  desc:'Free Whisper transcription' },
          { n:'3', label:'Gemini Analyzes',   desc:'Free AI insights & chat' },
        ].map(({ n, label, desc }) => (
          <div key={n} className="glass rounded-xl p-4 text-center border border-white/[0.06]">
            <div className="w-7 h-7 rounded-lg bg-electric/20 border border-electric/20 text-electric text-sm font-bold flex items-center justify-center mx-auto mb-2">{n}</div>
            <p className="text-xs font-semibold text-white/70">{label}</p>
            <p className="text-[11px] text-white/30 mt-0.5">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
