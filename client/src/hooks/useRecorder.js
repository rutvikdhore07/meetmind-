// src/hooks/useRecorder.js
// Fixed recording hook:
// 1. Offers "Mic Only" mode (no screen share required) — avoids media player errors
// 2. Proper audio-only MediaRecorder without video track to prevent playback issues
// 3. Falls back gracefully when screen share audio is unavailable
// 4. Handles all browser quirks for webm/ogg recording

import { useState, useRef, useCallback } from 'react';
import { screenshotsApi } from '../services/api.js';
import toast from 'react-hot-toast';

export function useRecorder() {
  const [status, setStatus]           = useState('idle');
  const [mode, setMode]               = useState('mic');   // 'mic' | 'screen'
  const [duration, setDuration]       = useState(0);
  const [audioBlob, setAudioBlob]     = useState(null);
  const [audioUrl, setAudioUrl]       = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [error, setError]             = useState(null);
  const [ocrProgress, setOcrProgress] = useState(0);

  const recorderRef   = useRef(null);
  const streamRef     = useRef(null);
  const chunksRef     = useRef([]);
  const timerRef      = useRef(null);
  const ssIntervalRef = useRef(null);

  /**
   * Start recording
   * @param {object} opts
   * @param {'mic'|'screen'} opts.mode - 'mic' = microphone only, 'screen' = screen + mic
   * @param {boolean} opts.screenshots - capture screenshots (only relevant for 'screen' mode)
   */
  const start = useCallback(async (opts = { mode: 'mic', screenshots: false }) => {
    setError(null);
    setAudioBlob(null);
    setAudioUrl(null);
    setScreenshots([]);
    setOcrProgress(0);
    setMode(opts.mode || 'mic');
    setStatus('requesting');

    try {
      let audioStream;
      let videoTrackForScreenshots = null;

      if (opts.mode === 'screen') {
        // ── Screen + audio mode ──────────────────────────────
        let displayStream;
        try {
          displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: opts.screenshots
              ? { width: 1280, height: 720, frameRate: 5 }
              : true,
            audio: true,   // request system audio (works on Chrome)
          });
        } catch (err) {
          // User cancelled or permission denied
          if (err.name === 'NotAllowedError' || err.name === 'AbortError') {
            throw new Error('Screen sharing was cancelled or denied.');
          }
          throw new Error(`Screen capture failed: ${err.message}`);
        }

        // Try to also get mic audio and mix both
        const ctx  = new AudioContext();
        const dest = ctx.createMediaStreamDestination();

        // Add display audio if available
        if (displayStream.getAudioTracks().length > 0) {
          ctx.createMediaStreamSource(displayStream).connect(dest);
        }

        // Try adding mic audio
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          ctx.createMediaStreamSource(micStream).connect(dest);
        } catch {
          // Mic not available, that's fine
        }

        audioStream = dest.stream;

        if (opts.screenshots) {
          videoTrackForScreenshots = displayStream.getVideoTracks()[0] || null;
        }

        // Stop recording when user closes screen share picker
        displayStream.getVideoTracks().forEach((t) => {
          t.onended = () => { stop(); };
        });

        // Keep display stream reference for cleanup
        streamRef.current = displayStream;

      } else {
        // ── Microphone only mode (DEFAULT — most reliable) ───
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              sampleRate: 44100,
            },
            video: false,
          });
          audioStream = micStream;
          streamRef.current = micStream;
        } catch (err) {
          if (err.name === 'NotAllowedError') {
            throw new Error('Microphone permission denied. Please allow microphone access and try again.');
          }
          throw new Error(`Microphone access failed: ${err.message}`);
        }
      }

      // ── Set up MediaRecorder with audio-only stream ─────────
      chunksRef.current = [];
      const mimeType    = getBestAudioMime();

      let recorder;
      try {
        recorder = new MediaRecorder(audioStream, mimeType ? { mimeType } : {});
      } catch {
        // Fallback: no mimeType constraints
        recorder = new MediaRecorder(audioStream);
      }

      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onerror = (e) => {
        console.error('MediaRecorder error:', e.error);
        setError('Recording error: ' + (e.error?.message || 'unknown'));
      };

      recorder.onstop = () => {
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob      = new Blob(chunksRef.current, { type: finalMime });
        const url       = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setStatus('stopped');
        clearInterval(timerRef.current);
        clearInterval(ssIntervalRef.current);
      };

      recorder.start(500); // collect chunks every 500ms
      setStatus('recording');

      // Timer
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);

      // Screenshots (screen mode only)
      if (opts.screenshots && videoTrackForScreenshots && 'ImageCapture' in window) {
        const capture = new ImageCapture(videoTrackForScreenshots);
        ssIntervalRef.current = setInterval(async () => {
          try {
            const bitmap = await capture.grabFrame();
            const canvas = document.createElement('canvas');
            canvas.width  = bitmap.width;
            canvas.height = bitmap.height;
            canvas.getContext('2d').drawImage(bitmap, 0, 0);
            canvas.toBlob((blob) => {
              if (blob) {
                const url = URL.createObjectURL(blob);
                setScreenshots((prev) => [...prev, { blob, url, ts: Date.now() }]);
              }
            }, 'image/png', 0.8);
          } catch {
            // Screenshot failed silently — non-critical
          }
        }, 8000);
      }

    } catch (err) {
      setStatus('idle');
      setError(err.message);
      toast.error(err.message, { duration: 6000 });
    }
  }, []);

  const stop = useCallback(() => {
    try {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    } catch (e) {
      console.warn('Stop recorder error:', e.message);
    }
    // Stop all media tracks
    stopAllTracks(streamRef.current);
    clearInterval(timerRef.current);
    clearInterval(ssIntervalRef.current);
  }, []);

  const reset = useCallback(() => {
    stop();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    screenshots.forEach((s) => { try { URL.revokeObjectURL(s.url); } catch {} });
    setStatus('idle');
    setDuration(0);
    setAudioBlob(null);
    setAudioUrl(null);
    setScreenshots([]);
    setError(null);
    setOcrProgress(0);
    chunksRef.current    = [];
    recorderRef.current  = null;
    streamRef.current    = null;
  }, [audioUrl, screenshots]);

  /**
   * Run Tesseract OCR on captured screenshots and upload them
   * Falls back gracefully if Tesseract is unavailable
   */
  const processScreenshots = useCallback(async (meetingId) => {
    if (!screenshots.length || !meetingId) return '';

    let createWorker;
    try {
      // const tesseract = await import('tesseract.js');
      let createWorker;

try {
  const Tesseract = await import('tesseract.js');
  createWorker = Tesseract.createWorker;
} catch (e) {
  console.warn('Tesseract failed to load');
  return '';
}
    } catch {
      console.warn('Tesseract.js not available — skipping OCR');
      return '';
    }

    const worker   = await createWorker('eng');
    const allTexts = [];

    for (let i = 0; i < screenshots.length; i++) {
      setOcrProgress(Math.round(((i + 1) / screenshots.length) * 100));
      const ss = screenshots[i];
      try {
        const { data: { text } } = await worker.recognize(ss.blob);
        if (text.trim()) allTexts.push(text.trim());

        const fd = new FormData();
        fd.append('image',       ss.blob, `ss-${i}.png`);
        fd.append('meetingId',   meetingId);
        fd.append('ocrText',     text.trim());
        fd.append('capturedAt',  new Date(ss.ts).toISOString());
        await screenshotsApi.save(fd).catch(() => {});
      } catch (e) {
        console.warn(`OCR failed for screenshot ${i}:`, e.message);
      }
    }

    await worker.terminate().catch(() => {});
    setOcrProgress(100);
    return allTexts.join('\n\n');
  }, [screenshots]);

  return {
    status, mode, duration, audioBlob, audioUrl,
    screenshots, error, ocrProgress,
    start, stop, reset, processScreenshots,
  };
}

// ── Helpers ───────────────────────────────────────────────────
function getBestAudioMime() {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/mp4',
  ];
  return types.find((t) => {
    try { return MediaRecorder.isTypeSupported(t); }
    catch { return false; }
  }) || '';
}

function stopAllTracks(stream) {
  if (!stream) return;
  try { stream.getTracks().forEach((t) => t.stop()); } catch {}
}
