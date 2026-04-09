// src/components/ui/MeetingCard.jsx
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, MessageSquare, Calendar, ChevronRight, Mic, Camera } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { timeAgo } from '../../utils/format.js';
import useMeetingsStore from '../../store/meetingsStore.js';

export default function MeetingCard({ meeting, index = 0 }) {
  const navigate  = useNavigate();
  const del = useMeetingsStore((s) => s.delete);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (confirm('Delete this meeting permanently?')) await del(meeting.id);
  };

  const sentiment = meeting.transcripts?.sentiment;
  const sentimentColor = { positive:'#4FFFA0', neutral:'#7C6FFF', negative:'#ff5c5c' }[sentiment] || '#7C6FFF';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: [0.16,1,0.3,1] }}
      onClick={() => navigate(`/meetings/${meeting.id}`)}
      className="glass-hover rounded-2xl p-5 cursor-pointer group relative overflow-hidden"
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      {/* Sentiment accent */}
      <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl opacity-60"
        style={{ background: sentimentColor }} />

      <div className="pl-2">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={meeting.status} />
            {meeting.audio_url && <span className="badge bg-white/5 text-white/30 border border-white/[0.06]"><Mic size={10} /></span>}
            {meeting.transcripts?.action_items?.length > 0 && (
              <span className="badge bg-neon/8 text-neon/70 border border-neon/10 text-[10px]">
                {meeting.transcripts.action_items.length} actions
              </span>
            )}
          </div>
          <ChevronRight size={15} className="text-white/20 shrink-0 group-hover:text-electric/60 transition-colors mt-0.5" />
        </div>

        <h3 className="font-semibold text-white/90 text-sm mb-1 leading-snug">{meeting.title}</h3>

        {meeting.transcripts?.summary && (
          <p className="text-xs text-white/40 line-clamp-2 leading-relaxed mb-3">
            {meeting.transcripts.summary}
          </p>
        )}

        <div className="flex items-center gap-3 text-[11px] text-white/25">
          <span className="flex items-center gap-1"><Calendar size={10} />{timeAgo(meeting.created_at)}</span>
          {meeting.messages?.[0]?.count > 0 && (
            <span className="flex items-center gap-1"><MessageSquare size={10} />{meeting.messages[0].count}</span>
          )}
          <div className="flex-1" />
          <button
            onClick={handleDelete}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
