// src/pages/ProfilePage.jsx
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Brain, CheckSquare, MessageSquare } from 'lucide-react';
import useAuthStore from '../store/authStore.js';
import useMeetingsStore from '../store/meetingsStore.js';
import { fmtDate } from '../utils/format.js';

export default function ProfilePage() {
  const { user, signOut } = useAuthStore();
  const { meetings } = useMeetingsStore();

  const completed    = meetings.filter((m) => m.status === 'completed').length;
  const totalActions = meetings.reduce((a, m) => a + (m.transcripts?.action_items?.length || 0), 0);
  const totalChats   = meetings.reduce((a, m) => a + (m.messages?.[0]?.count || 0), 0);

  const name  = user?.user_metadata?.full_name || 'User';
  const initials = name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0,2);

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <motion.h1 initial={{ opacity:0 }} animate={{ opacity:1 }} className="text-2xl font-bold mb-8">Profile</motion.h1>

      {/* Avatar card */}
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
        className="glass rounded-2xl border border-white/[0.07] p-6 mb-5">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-electric to-neon flex items-center justify-center text-2xl font-bold text-ink-950 shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-white/90 truncate">{name}</h2>
            <div className="flex items-center gap-1.5 text-sm text-white/35 mt-1">
              <Mail size={13} /> {user?.email}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-white/20 mt-1">
              <Calendar size={11} /> Joined {user?.created_at ? fmtDate(user.created_at) : 'Unknown'}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
        className="grid grid-cols-3 gap-4 mb-6">
        {[
          { icon: Brain,         label:'Meetings',    value: meetings.length, color:'#7C6FFF' },
          { icon: CheckSquare,   label:'Actions',     value: totalActions,    color:'#4FFFA0' },
          { icon: MessageSquare, label:'Chat Messages',value: totalChats,      color:'#ff8c42' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="glass rounded-xl p-4 border border-white/[0.06] text-center">
            <Icon size={18} className="mx-auto mb-2" style={{ color }} />
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-white/30 mt-0.5">{label}</p>
          </div>
        ))}
      </motion.div>

      {/* Recent meetings */}
      {meetings.length > 0 && (
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
          className="glass rounded-2xl border border-white/[0.07] p-5 mb-6">
          <p className="section-label mb-4">Recent Activity</p>
          <div className="space-y-3">
            {meetings.slice(0,4).map((m) => (
              <div key={m.id} className="flex items-center gap-3 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-electric/60 shrink-0" />
                <span className="text-white/60 flex-1 truncate">{m.title}</span>
                <span className="text-white/20 text-xs shrink-0">{fmtDate(m.created_at)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Sign out */}
      <button onClick={signOut}
        className="w-full py-3 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-all">
        Sign out
      </button>
    </div>
  );
}
