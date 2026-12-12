import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api/client.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.set(null);
    setUser(null);
  }, []);

  // Restore the session on first load.
  useEffect(() => {
    if (!tokenStore.get()) return;
    api.auth
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => tokenStore.set(null))
      .finally(() => setInitializing(false));
  }, []);

  // Any 401 from the API (expired token) signs the user out.
  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('eduflow:unauthorized', onUnauthorized);
    return () => window.removeEventListener('eduflow:unauthorized', onUnauthorized);
  }, [logout]);

  const startSession = useCallback(({ token, user }) => {
    tokenStore.set(token);
    setUser(user);
    return user;
  }, []);

  const login = useCallback(async (email, password) => startSession(await api.auth.login(email, password)), [startSession]);
  const register = useCallback(async (data) => startSession(await api.auth.register(data)), [startSession]);

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      setUser,
    }),
    [user, initializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
