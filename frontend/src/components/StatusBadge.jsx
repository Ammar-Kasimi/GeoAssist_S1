import { memo } from 'react';
import { STATUS_CLASSES, STATUS_LABELS } from '../utils/status';

const StatusBadge = memo(function StatusBadge({ statut }) {
  const label = STATUS_LABELS[statut] || statut;
  const classes = STATUS_CLASSES[statut] || 'bg-slate-100 text-slate-700';

  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
      {label}
    </span>
  );
});

export default StatusBadge;
