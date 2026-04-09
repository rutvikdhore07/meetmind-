// src/store/meetingsStore.js
import { create } from 'zustand';
import { meetingsApi, uploadApi } from '../services/api.js';
import toast from 'react-hot-toast';

const useMeetingsStore = create((set, get) => ({
  meetings: [],
  total: 0,
  current: null,
  loading: false,
  uploading: false,
  uploadProgress: 0,

  fetch: async (params = {}) => {
    set({ loading: true });
    try {
      const r = await meetingsApi.list(params);
      set({ meetings: r.data.data.meetings || [], total: r.data.data.total || 0, loading: false });
    } catch (e) {
      set({ loading: false });
      toast.error(e.message);
    }
  },

  fetchOne: async (id) => {
    set({ loading: true });
    try {
      const r = await meetingsApi.get(id);
      set({ current: r.data.data, loading: false });
      return r.data.data;
    } catch (e) {
      set({ loading: false });
      toast.error(e.message);
      return null;
    }
  },

  upload: async (file, title) => {
    set({ uploading: true, uploadProgress: 0 });
    try {
      const fd = new FormData();
      fd.append('audio', file);
      if (title) fd.append('title', title);
      const r = await uploadApi.audio(fd, (p) => set({ uploadProgress: p }));
      const m = r.data.data.meeting;
      set((s) => ({ meetings: [m, ...s.meetings], uploading: false, uploadProgress: 0 }));
      toast.success('Uploaded! Processing your meeting…');
      return m;
    } catch (e) {
      set({ uploading: false, uploadProgress: 0 });
      toast.error(e.message);
      return null;
    }
  },

  delete: async (id) => {
    try {
      await meetingsApi.delete(id);
      set((s) => ({
        meetings: s.meetings.filter((m) => m.id !== id),
        current: s.current?.id === id ? null : s.current,
      }));
      toast.success('Meeting deleted');
      return true;
    } catch (e) {
      toast.error(e.message);
      return false;
    }
  },

  patchLocal: (updated) =>
    set((s) => ({
      meetings: s.meetings.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)),
      current: s.current?.id === updated.id ? { ...s.current, ...updated } : s.current,
    })),

  clearCurrent: () => set({ current: null }),
}));

export default useMeetingsStore;
