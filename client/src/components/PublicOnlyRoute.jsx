import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

export default function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="loading-screen" aria-live="polite">
        <span className="loading-spinner" aria-hidden="true" />
        <p>Restoring your session…</p>
      </main>
    );
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}
