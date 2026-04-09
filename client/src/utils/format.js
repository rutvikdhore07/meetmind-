// src/utils/format.js
import { formatDistanceToNow, format } from 'date-fns';
export const timeAgo    = (d) => formatDistanceToNow(new Date(d), { addSuffix: true });
export const fmtDate    = (d) => format(new Date(d), 'MMM d, yyyy · h:mm a');
export const fmtDur     = (s) => {
  if (!s) return '0:00';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${m}:${String(sec).padStart(2,'0')}`;
};
export const toMB = (b) => (b / 1048576).toFixed(1);
