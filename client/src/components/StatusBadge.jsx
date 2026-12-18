import { CheckCircle2, Circle, Clock3, LockKeyhole } from 'lucide-react';

const statusMeta = {
  open: { label: 'Open', className: 'status-open', Icon: Circle },
  in_progress: { label: 'In progress', className: 'status-progress', Icon: Clock3 },
  resolved: { label: 'Resolved', className: 'status-resolved', Icon: CheckCircle2 },
  closed: { label: 'Closed', className: 'status-closed', Icon: LockKeyhole },
};

export default function StatusBadge({ status }) {
  const meta = statusMeta[status] || statusMeta.open;
  const { Icon } = meta;

  return (
    <span className={`status-badge ${meta.className}`}>
      <Icon size={13} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
