import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const authVersion = useRef(0);

  const refreshUser = useCallback(async () => {
    const version = authVersion.current;
    try {
      const data = await apiRequest('/auth/me');
      if (version !== authVersion.current) return;
      setUser(data.user);
      setError('');
    } catch (err) {
      if (version !== authVersion.current) return;
      setUser(null);
      if (err.status !== 401) setError(err.message);
    } finally {
      if (version === authVersion.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const version = ++authVersion.current;
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (version !== authVersion.current) return data.user;
      setUser(data.user);
      setLoading(false);
      setError('');
      return data.user;
    } catch (err) {
      if (version === authVersion.current) setLoading(false);
      throw err;
    }
  };

  const register = async (payload) => {
    const version = ++authVersion.current;
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: payload,
      });
      if (version !== authVersion.current) return data.user;
      setUser(data.user);
      setLoading(false);
      setError('');
      return data.user;
    } catch (err) {
      if (version === authVersion.current) setLoading(false);
      throw err;
    }
  };

  const updateProfile = async (name) => {
    const data = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: { name },
    });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    authVersion.current += 1;
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
    setLoading(false);
    setError('');
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, updateProfile, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
