// src/components/ui/UploadZone.jsx
import { useRef, useState, useCallback } from 'react';
import { Upload, FileAudio, X } from 'lucide-react';
import { toMB } from '../../utils/format.js';

export default function UploadZone({ onFile, disabled }) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const ref = useRef(null);

  const accept = (f) => { if (!f) return; setFile(f); onFile(f); };
  const clear  = (e) => { e.stopPropagation(); setFile(null); onFile(null); if (ref.current) ref.current.value = ''; };

  const onDrop = useCallback((e) => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files[0]); }, []);

  return (
    <div
      onDrop={onDrop}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onClick={() => !file && !disabled && ref.current?.click()}
      className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200
        ${dragging ? 'border-electric/60 bg-electric/5' : 'border-white/10 bg-white/[0.02]'}
        ${!file && !disabled ? 'cursor-pointer hover:border-electric/30 hover:bg-electric/[0.03]' : ''}
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <input ref={ref} type="file"
        accept="audio/*,video/webm,.webm,.mp4,.mp3,.wav,.ogg,.m4a"
        className="hidden"
        onChange={(e) => accept(e.target.files[0])}
        disabled={disabled}
      />
      {file ? (
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-electric/20 border border-electric/20 flex items-center justify-center">
            <FileAudio size={20} className="text-electric" />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium text-white/80 truncate max-w-[200px]">{file.name}</p>
            <p className="text-xs text-white/30 mt-0.5">{toMB(file.size)} MB</p>
          </div>
          {!disabled && (
            <button onClick={clear} className="ml-2 p-1.5 rounded-lg hover:bg-white/10 transition-colors">
              <X size={14} className="text-white/40" />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="w-12 h-12 rounded-2xl glass border border-white/[0.08] flex items-center justify-center mx-auto mb-3">
            <Upload size={22} className="text-white/30" />
          </div>
          <p className="text-sm font-medium text-white/60">Drop audio or video file here</p>
          <p className="text-xs text-white/25 mt-1">or click to browse · WebM, MP4, MP3, WAV — max 500 MB</p>
        </>
      )}
    </div>
  );
}
