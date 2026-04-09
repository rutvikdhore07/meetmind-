// src/pages/AuthPage.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import useAuthStore from '../store/authStore.js';
import { MindLogo } from '../components/layout/AppLayout.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [params]    = useSearchParams();
  const [tab, setTab]       = useState(params.get('tab') === 'signup' ? 'signup' : 'login');
  const [name, setName]     = useState('');
  const [email, setEmail]   = useState('');
  const [pwd, setPwd]       = useState('');
  const [show, setShow]     = useState(false);
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => { setTab(params.get('tab') === 'signup' ? 'signup' : 'login'); }, [params]);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !pwd) return;
    setLoading(true);
    try {
      if (tab === 'signup') {
        if (!name.trim()) { toast.error('Name is required'); setLoading(false); return; }
        await signUp(email, pwd, name.trim());
        toast.success('Account created! Check your email to confirm.');
      } else {
        await signIn(email, pwd);
        toast.success('Welcome back!');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 bg-mesh-2 flex flex-col items-center justify-center px-4">
      <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.5, ease:[0.16,1,0.3,1] }}
        className="w-full max-w-md">

        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <MindLogo size={44} />
          <h1 className="text-2xl font-bold mt-4 tracking-tight">MeetMind</h1>
          <p className="text-sm text-white/35 mt-1">AI Meeting Intelligence</p>
        </div>

        {/* Card */}
        <div className="glass rounded-3xl border border-white/[0.08] p-8 shadow-glass-lg">
          {/* Tab toggle */}
          <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-7">
            {['login','signup'].map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === t ? 'bg-electric text-white shadow-electric-sm' : 'text-white/40 hover:text-white/70'
                }`}>
                {t === 'login' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-white/40 mb-1.5">Full name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Ada Lovelace" className="input-dark" required />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-white/40 mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com" className="input-dark" required />
            </div>

            <div>
              <label className="block text-xs font-medium text-white/40 mb-1.5">Password</label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  placeholder="••••••••" className="input-dark pr-10" required minLength={6} />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/60 transition-colors">
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-electric justify-center py-3 mt-2 disabled:opacity-50">
              {loading ? <Spinner size={16} /> : (tab === 'login' ? 'Sign in' : 'Create account')}
            </button>
          </form>

          {tab === 'signup' && (
            <p className="text-xs text-white/20 text-center mt-4">
              By signing up you agree to our terms of service and privacy policy.
            </p>
          )}
        </div>

        <Link to="/" className="flex items-center gap-1.5 text-sm text-white/25 hover:text-white/60 mt-6 mx-auto w-fit transition-colors">
          <ArrowLeft size={14} /> Back to home
        </Link>
      </motion.div>
    </div>
  );
}
