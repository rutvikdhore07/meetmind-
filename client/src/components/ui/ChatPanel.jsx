// src/components/ui/ChatPanel.jsx
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Bot, User, Sparkles } from 'lucide-react';
import { chatApi } from '../../services/api.js';
import { fmtDate } from '../../utils/format.js';
import toast from 'react-hot-toast';

const SUGGESTIONS = [
  'What were the key decisions made?',
  'Who has action items and what are they?',
  'What risks or blockers were discussed?',
  'Give me a one-sentence summary.',
];

export default function ChatPanel({ meeting }) {
  const [messages, setMessages] = useState(meeting.messages || []);
  const [input, setInput]       = useState('');
  const [sending, setSending]   = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, sending]);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q || sending) return;
    setInput('');
    setSending(true);
    const temp = { id: 'tmp', role: 'user', content: q, created_at: new Date().toISOString() };
    setMessages((p) => [...p, temp]);

    try {
      const res = await chatApi.send(meeting.id, q);
      const { question: savedQ, answer } = res.data.data;
      setMessages((p) => [...p.filter((m) => m.id !== 'tmp'), savedQ, answer]);
    } catch (e) {
      setMessages((p) => p.filter((m) => m.id !== 'tmp'));
      toast.error(e.message);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const clear = async () => {
    if (!confirm('Clear all chat history?')) return;
    try { await chatApi.clear(meeting.id); setMessages([]); toast.success('Cleared'); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-electric/20 border border-electric/20 flex items-center justify-center">
            <Sparkles size={13} className="text-electric" />
          </div>
          <span className="font-semibold text-sm text-white/90">Chat with Meeting</span>
        </div>
        {messages.length > 0 && (
          <button onClick={clear} className="flex items-center gap-1.5 text-xs text-white/25 hover:text-red-400 transition-colors">
            <Trash2 size={11} /> Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
        {messages.length === 0 && !sending && (
          <div className="pt-2">
            <p className="text-xs text-white/25 text-center mb-4">Ask anything about this meeting</p>
            <div className="space-y-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)}
                  className="w-full text-left text-xs px-3.5 py-2.5 rounded-xl glass-hover border border-white/[0.06] text-white/40 hover:text-white/80 transition-all">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16,1,0.3,1] }}>
              <Bubble msg={msg} />
            </motion.div>
          ))}
        </AnimatePresence>

        {sending && <TypingBubble />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-white/[0.06]">
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef} rows={1} value={input}
            onChange={(e) => { setInput(e.target.value); e.target.style.height='auto'; e.target.style.height=Math.min(e.target.scrollHeight,120)+'px'; }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask about this meeting… (Enter to send)"
            disabled={sending}
            className="input-dark resize-none overflow-hidden leading-relaxed text-sm flex-1"
          />
          <button onClick={() => send()} disabled={!input.trim() || sending}
            className="btn-electric shrink-0 !p-2.5 !gap-0 disabled:opacity-40 disabled:cursor-not-allowed">
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Bubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 ${isUser ? 'bg-electric' : 'bg-ink-700 border border-white/10'}`}>
        {isUser ? <User size={11} className="text-white" /> : <Bot size={11} className="text-white/70" />}
      </div>
      <div className={`max-w-[80%] flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser ? 'bg-electric/20 text-white border border-electric/20 rounded-tr-sm'
                 : 'bg-white/[0.05] text-white/80 border border-white/[0.06] rounded-tl-sm'
        }`}>
          {msg.content}
        </div>
        <span className="text-[10px] text-white/20 px-1">{fmtDate(msg.created_at)}</span>
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex gap-2.5">
      <div className="w-6 h-6 rounded-full bg-ink-700 border border-white/10 flex items-center justify-center shrink-0 mt-1">
        <Bot size={11} className="text-white/70" />
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/[0.05] border border-white/[0.06] flex items-center gap-1.5">
        {[0,1,2].map((i) => <span key={i} className="typing-dot w-1.5 h-1.5 rounded-full bg-white/30 block" style={{ animationDelay:`${i*0.16}s` }} />)}
      </div>
    </div>
  );
}
