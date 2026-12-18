import { AlertTriangle, Inbox, LoaderCircle } from 'lucide-react';

export function LoadingState({ label = 'Loading tickets…' }) {
  return (
    <div className="async-state" role="status">
      <LoaderCircle className="async-spinner" size={23} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="async-state async-error" role="alert">
      <AlertTriangle size={21} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && <button className="secondary-button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title = 'No tickets yet', message }) {
  return (
    <div className="async-state async-empty">
      <Inbox size={24} aria-hidden="true" />
      <strong>{title}</strong>
      {message && <span>{message}</span>}
    </div>
  );
}
