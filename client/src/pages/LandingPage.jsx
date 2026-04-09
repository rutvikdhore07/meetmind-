// src/pages/LandingPage.jsx
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  Mic, Camera, Brain, MessageSquare, Zap,
  CheckCircle, ChevronRight, ArrowRight, Star,
  FileText, Users, Lock
} from 'lucide-react';
import { MindLogo } from '../components/layout/AppLayout.jsx';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] },
});

export default function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <div className="min-h-screen bg-ink-950 overflow-x-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(ellipse, #7C6FFF 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-[600px] h-[400px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(ellipse, #4FFFA0 0%, transparent 70%)' }} />
      </div>

      {/* Nav */}
      <nav className="relative z-20 flex items-center justify-between px-6 md:px-12 h-16 border-b border-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <MindLogo size={30} />
          <span className="font-bold text-lg tracking-tight">MeetMind</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/auth?tab=login" className="btn-ghost text-sm">Sign in</Link>
          <Link to="/auth?tab=signup" className="btn-neon text-sm">Start free →</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section ref={heroRef} className="relative z-10 flex flex-col items-center text-center px-6 pt-24 pb-32">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="max-w-4xl mx-auto">
          <motion.div {...fadeUp(0)}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-white/[0.08] text-xs font-medium text-white/50 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-neon animate-pulse" />
            AI-powered meeting intelligence · Now in beta
          </motion.div>

          <motion.h1 {...fadeUp(0.1)}
            className="font-display text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6">
            Meetings that{' '}
            <span className="gradient-text">think for you</span>
          </motion.h1>

          <motion.p {...fadeUp(0.2)}
            className="text-lg md:text-xl text-white/40 max-w-2xl mx-auto leading-relaxed mb-10">
            Record, transcribe, and extract deep AI insights from every meeting.
            Get summaries, action items, and chat with your meeting content — instantly.
          </motion.p>

          <motion.div {...fadeUp(0.3)} className="flex flex-col sm:flex-row items-center gap-3 justify-center">
            <Link to="/auth?tab=signup" className="btn-neon text-base px-7 py-3">
              Start Recording Free <ArrowRight size={17} />
            </Link>
            <Link to="/auth?tab=login" className="btn-ghost text-base px-7 py-3">
              Sign in <ChevronRight size={17} />
            </Link>
          </motion.div>

          <motion.div {...fadeUp(0.4)} className="flex items-center justify-center gap-6 mt-10 text-xs text-white/25">
            {['No credit card', 'Free forever plan', 'GDPR compliant'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle size={11} className="text-neon/60" /> {t}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Hero visual — dashboard mockup */}
        <motion.div {...fadeUp(0.5)} className="relative mt-20 w-full max-w-5xl mx-auto">
          <div className="absolute inset-0 rounded-3xl opacity-30"
            style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 100%, #7C6FFF 0%, transparent 70%)' }} />
          <div className="relative glass rounded-3xl border border-white/[0.08] overflow-hidden shadow-glass-lg p-6 md:p-8">
            {/* Mock dashboard */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <MindLogo size={22} />
                <div>
                  <div className="h-2.5 w-32 bg-white/10 rounded-full" />
                  <div className="h-2 w-20 bg-white/5 rounded-full mt-1.5" />
                </div>
              </div>
              <div className="flex gap-2">
                {['#4FFFA0','#7C6FFF','#ff8c42'].map((c, i) => (
                  <div key={i} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[{l:'Meetings',v:'24',c:'#7C6FFF'},{l:'Processed',v:'21',c:'#4FFFA0'},{l:'Actions',v:'47',c:'#ff8c42'}].map(({ l, v, c }) => (
                <div key={l} className="glass rounded-xl p-3 border border-white/[0.06]">
                  <div className="text-xl font-bold" style={{ color: c }}>{v}</div>
                  <div className="text-xs text-white/30 mt-0.5">{l}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {['Q3 Planning Session', 'Design Review — v2.4', 'Investor Update Call', 'Sprint Retrospective'].map((t, i) => (
                <div key={t} className="glass rounded-xl px-4 py-3 border border-white/[0.05] flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: ['#4FFFA0','#4FFFA0','#7C6FFF','#ff8c42'][i] }} />
                  <div className="h-2 flex-1 bg-white/10 rounded-full" style={{ width: `${70 + i * 5}%` }} />
                  <div className="text-[10px] text-white/20">{['2m ago','1h ago','3h ago','1d ago'][i]}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative z-10 px-6 md:px-12 py-24 max-w-6xl mx-auto">
        <motion.div {...fadeUp()} className="text-center mb-16">
          <p className="section-label mb-3">Features</p>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Everything your meetings <br />
            <span className="gradient-text-electric">were missing</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} {...fadeUp(i * 0.07)}
              className="glass-hover rounded-2xl p-6 border border-white/[0.06] group">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: f.bg, border: `1px solid ${f.color}25` }}>
                <f.icon size={18} style={{ color: f.color }} />
              </div>
              <h3 className="font-semibold text-white/90 mb-2">{f.title}</h3>
              <p className="text-sm text-white/35 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative z-10 px-6 md:px-12 py-24 bg-ink-900/40 border-y border-white/[0.05]">
        <div className="max-w-4xl mx-auto">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <p className="section-label mb-3">How it works</p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Three steps to meeting intelligence</h2>
          </motion.div>

          <div className="relative">
            {/* Connector line */}
            <div className="absolute top-8 left-8 right-8 h-px bg-gradient-to-r from-transparent via-electric/30 to-transparent hidden md:block" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {STEPS.map((s, i) => (
                <motion.div key={s.title} {...fadeUp(i * 0.1)} className="flex flex-col items-center text-center gap-4">
                  <div className="relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold border"
                    style={{ background: s.bg, borderColor: s.color + '30', color: s.color, boxShadow: `0 0 24px ${s.color}20` }}>
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-white/90 mb-1.5">{s.title}</h3>
                    <p className="text-sm text-white/35 leading-relaxed">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative z-10 px-6 md:px-12 py-32">
        <motion.div {...fadeUp()} className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'rgba(79,255,160,0.1)', border: '1px solid rgba(79,255,160,0.2)' }}>
            <Zap size={28} className="text-neon" />
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-5">
            Ready to unlock your <span className="gradient-text">meetings?</span>
          </h2>
          <p className="text-lg text-white/35 mb-10">
            Join teams using MeetMind to capture every decision, action item, and insight.
          </p>
          <Link to="/auth?tab=signup"
            className="inline-flex items-center gap-2 btn-neon text-base px-8 py-3.5">
            Get started for free <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.05] px-6 md:px-12 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <MindLogo size={22} />
          <span className="text-sm font-medium text-white/50">MeetMind</span>
        </div>
        <p className="text-xs text-white/20">© 2025 MeetMind. Built with Groq + Gemini + Supabase.</p>
      </footer>
    </div>
  );
}

const FEATURES = [
  { title: 'Screen Recording',   icon: Camera,       color: '#7C6FFF', bg: 'rgba(124,111,255,0.1)', desc: 'Capture your screen and system audio simultaneously with one click.' },
  { title: 'Audio Transcription',icon: Mic,          color: '#4FFFA0', bg: 'rgba(79,255,160,0.1)',  desc: 'Groq Whisper converts speech to accurate text in seconds.' },
  { title: 'Screenshot OCR',     icon: FileText,     color: '#ff8c42', bg: 'rgba(255,140,66,0.1)',  desc: 'Extract text from screen captures using Tesseract OCR engine.' },
  { title: 'AI Summaries',       icon: Brain,        color: '#7C6FFF', bg: 'rgba(124,111,255,0.1)', desc: 'Gemini 1.5 Flash generates concise and detailed summaries automatically.' },
  { title: 'Action Items',       icon: CheckCircle,  color: '#4FFFA0', bg: 'rgba(79,255,160,0.1)',  desc: 'Structured tasks with owners and deadlines extracted from every meeting.' },
  { title: 'Chat with Meetings', icon: MessageSquare,color: '#ff8c42', bg: 'rgba(255,140,66,0.1)',  desc: 'Ask natural language questions about your meeting from meeting content.' },
  { title: 'Team Collaboration', icon: Users,        color: '#7C6FFF', bg: 'rgba(124,111,255,0.1)', desc: 'Share meeting insights across your organization effortlessly.' },
  { title: 'Secure Storage',     icon: Lock,         color: '#4FFFA0', bg: 'rgba(79,255,160,0.1)',  desc: 'All recordings and data stored securely in Supabase with row-level security.' },
  { title: 'Smart Search',       icon: Zap,          color: '#ff8c42', bg: 'rgba(255,140,66,0.1)',  desc: 'Find any meeting, decision, or action item instantly across your history.' },
];

const STEPS = [
  { title: 'Record your meeting', desc: 'Start screen capture with audio. MeetMind runs silently in the background capturing everything.', color: '#7C6FFF', bg: 'rgba(124,111,255,0.1)' },
  { title: 'AI processes it',     desc: 'Whisper transcribes audio, OCR extracts screen text, and Gemini AI analyzes the combined content.',     color: '#4FFFA0', bg: 'rgba(79,255,160,0.1)' },
  { title: 'Explore insights',    desc: 'Get summaries, key points, action items, and chat with your meeting — all within seconds.',       color: '#ff8c42', bg: 'rgba(255,140,66,0.1)' },
];
