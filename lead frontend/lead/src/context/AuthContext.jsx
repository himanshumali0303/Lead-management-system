import { createContext, useContext, useState, useCallback } from 'react';

import { login as apiLogin } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [username, setUsername] = useState(
    () => localStorage.getItem('username') || ''
  );
  const [role, setRole] = useState(() => localStorage.getItem('role') || '');

  const login = useCallback(async ({ username, password }) => {
    const data = await apiLogin(username, password);

    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('username', data.username || username);

    setToken(data.token);
    setRole(data.role);
    setUsername(data.username || username);

    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');

    setToken('');
    setRole('');
    setUsername('');
  }, []);

  const value = {
    token,
    username,
    role,
    isAuthenticated: Boolean(token),
    isAdmin: role === 'admin',
    isManager: role === 'manager' || role === 'admin',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return ctx;
}