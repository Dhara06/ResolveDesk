import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, clearStoredToken, getStoredToken, storeToken } from '../services/api.js';
import { AuthContext } from './authContextInstance.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        if (active) setUser(data.user);
      } catch {
        clearStoredToken();
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    const handleExpiredSession = () => {
      if (active) setUser(null);
    };

    window.addEventListener('resolvedesk:session-expired', handleExpiredSession);
    restoreSession();

    return () => {
      active = false;
      window.removeEventListener('resolvedesk:session-expired', handleExpiredSession);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    storeToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
