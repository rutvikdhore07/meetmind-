// src/components/ui/EmptyState.jsx
import { motion } from 'framer-motion';
export default function EmptyState({ icon: Icon, title, desc, action }) {
  return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
      className="flex flex-col items-center justify-center py-20 text-center">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl glass border border-white/[0.08] flex items-center justify-center mb-5">
          <Icon size={28} className="text-white/20" />
        </div>
      )}
      <h3 className="font-semibold text-white/70 mb-1.5">{title}</h3>
      {desc && <p className="text-sm text-white/30 max-w-xs mb-6">{desc}</p>}
      {action}
    </motion.div>
  );
}
