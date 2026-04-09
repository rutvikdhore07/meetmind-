// src/store/authStore.js
import { create } from 'zustand';
import { supabase } from '../services/supabase.js';
import toast from 'react-hot-toast';

const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  loading: true,

  init: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    set({ session, user: session?.user ?? null, loading: false });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
    });
  },

  signUp: async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name } },
    });
    if (error) throw error;
    return data;
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    set({ user: data.user, session: data.session });
    return data;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null });
    toast.success('Signed out');
  },
}));

export default useAuthStore;
