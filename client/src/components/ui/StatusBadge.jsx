// src/components/ui/StatusBadge.jsx
import { Clock, Loader2, CheckCircle2, XCircle } from 'lucide-react';
const MAP = {
  pending:    { label:'Pending',    cls:'badge-pending',    Icon: Clock },
  processing: { label:'Processing', cls:'badge-processing', Icon: Loader2 },
  completed:  { label:'Completed',  cls:'badge-completed',  Icon: CheckCircle2 },
  failed:     { label:'Failed',     cls:'badge-failed',     Icon: XCircle },
};
export default function StatusBadge({ status }) {
  const { label, cls, Icon } = MAP[status] || MAP.pending;
  return (
    <span className={`badge ${cls}`}>
      <Icon size={11} className={status === 'processing' ? 'animate-spin' : ''} />
      {label}
    </span>
  );
}
