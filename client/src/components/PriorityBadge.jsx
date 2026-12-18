import { ArrowDown, ArrowUp, ChevronsUp, Minus } from 'lucide-react';

const priorityMeta = {
  low: { label: 'Low', className: 'priority-low', Icon: ArrowDown },
  medium: { label: 'Medium', className: 'priority-medium', Icon: Minus },
  high: { label: 'High', className: 'priority-high', Icon: ArrowUp },
  urgent: { label: 'Urgent', className: 'priority-urgent', Icon: ChevronsUp },
};

export default function PriorityBadge({ priority }) {
  const meta = priorityMeta[priority] || priorityMeta.medium;
  const { Icon } = meta;

  return (
    <span className={`priority-badge ${meta.className}`}>
      <Icon size={13} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
