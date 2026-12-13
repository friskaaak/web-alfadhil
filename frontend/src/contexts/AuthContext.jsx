import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminService } from '../services/adminService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('alfadhil_admin_token'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('alfadhil_admin_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await adminService.getMe();
        if (active) {
          const userData = res.data?.data ?? res.data;
          setUser(userData);
          localStorage.setItem('alfadhil_admin_user', JSON.stringify(userData));
        }
      } catch {
        if (active) {
          setToken(null);
          setUser(null);
          localStorage.removeItem('alfadhil_admin_token');
          localStorage.removeItem('alfadhil_admin_user');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token]);

  const login = async (credentials) => {
    const res = await adminService.login(credentials);
    const payload = res.data?.data ?? res.data;
    localStorage.setItem('alfadhil_admin_token', payload.token);
    localStorage.setItem('alfadhil_admin_user', JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
    return payload;
  };

  const logout = async () => {
    try {
      await adminService.logout();
    } catch {
      // Tetap bersihkan sesi lokal
    } finally {
      localStorage.removeItem('alfadhil_admin_token');
      localStorage.removeItem('alfadhil_admin_user');
      setToken(null);
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('alfadhil_admin_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token),
        login,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}