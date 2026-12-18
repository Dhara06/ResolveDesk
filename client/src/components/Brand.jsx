import { LifeBuoy } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Brand({ compact = false }) {
  return (
    <Link className={`brand${compact ? ' brand-compact' : ''}`} to="/login" aria-label="ResolveDesk home">
      <span className="brand-mark" aria-hidden="true">
        <LifeBuoy size={21} strokeWidth={2.2} />
      </span>
      <span className="brand-name">ResolveDesk</span>
    </Link>
  );
}
