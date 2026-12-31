import React, { createContext, useContext, useState } from 'react';
import { apiRequest, AuthSession, UserProfile } from '../services/api';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ requiresConfirmation: boolean; message?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await apiRequest<AuthSession>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.data) {
        setToken(res.data.access_token);
        setUser(res.data.user);
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    email: string,
    password: string,
    fullName: string,
  ) => {
    setLoading(true);
    try {
      const res = await apiRequest<
        AuthSession & { requires_email_confirmation?: boolean; user: UserProfile }
      >('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          role: 'staff',
        }),
      });

      if (res.data?.access_token) {
        setToken(res.data.access_token);
        setUser(res.data.user);
        return { requiresConfirmation: false };
      }

      return {
        requiresConfirmation: true,
        message: res.message ?? 'Please check your email to confirm your account.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (token) {
        await apiRequest('/api/v1/auth/logout', { method: 'POST' }, token).catch(
          () => undefined,
        );
      }
    } finally {
      setToken(null);
      setUser(null);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
