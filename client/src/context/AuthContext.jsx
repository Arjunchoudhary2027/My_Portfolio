import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/endpoints';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    authApi.me().then((r) => setAdmin(r.data)).catch(() => setAdmin(null)).finally(() => setChecking(false));
    const expired = () => setAdmin(null);
    window.addEventListener('auth:expired', expired);
    return () => window.removeEventListener('auth:expired', expired);
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    setAdmin(res.data);
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } finally { setAdmin(null); }
  }, []);

  const value = useMemo(() => ({ admin, checking, login, logout }), [admin, checking, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
