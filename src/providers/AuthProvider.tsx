'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ApiError,
  apiRequest,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '@/lib/api';
import type { AuthSession, AuthUser, RegisterPayload } from '@/types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isBlocked: boolean;
  hasStoredToken: boolean;
  isSessionDegraded: boolean;
  authError: string;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  updateUser: (user: AuthUser) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isBlockedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}

function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [hasStoredToken, setHasStoredToken] = useState(false);
  const [authError, setAuthError] = useState('');

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setStoredUser(null);
    setUser(null);
    setIsBlocked(false);
    setHasStoredToken(false);
    setAuthError('');
  }, []);

  const markBlocked = useCallback((message: string) => {
    setStoredToken(null);
    setStoredUser(null);
    setUser(null);
    setIsBlocked(true);
    setHasStoredToken(false);
    setAuthError(message);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const token = getStoredToken();
      if (!token) {
        if (active) {
          setHasStoredToken(false);
          setIsLoading(false);
        }
        return;
      }

      if (active) {
        setHasStoredToken(true);
        setUser(getStoredUser());
      }

      try {
        const profile = await apiRequest<AuthUser>('/auth/me', { token });
        if (active) {
          setStoredUser(profile);
          setUser(profile);
          setIsBlocked(false);
          setHasStoredToken(true);
          setAuthError('');
        }
      } catch (error) {
        if (!active) return;
        if (isBlockedError(error)) {
          markBlocked(
            error instanceof Error
              ? error.message
              : 'Your account is blocked. Please contact an administrator.'
          );
        } else if (isUnauthorizedError(error)) {
          clearSession();
        } else {
          setHasStoredToken(Boolean(getStoredToken()));
          setAuthError(
            error instanceof Error
              ? `Session check failed: ${error.message}. Your session is preserved; please retry.`
              : 'Session check failed. Your session is preserved; please retry.'
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [clearSession, markBlocked]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const session = await apiRequest<AuthSession>('/auth/login', {
          method: 'POST',
          skipAuth: true,
          body: JSON.stringify({ email, password }),
        });
        setStoredToken(session.accessToken);
        setStoredUser(session.user);
        setUser(session.user);
        setIsBlocked(false);
        setHasStoredToken(true);
        setAuthError('');
        return session.user;
      } catch (error) {
        if (isBlockedError(error)) {
          markBlocked(
            error instanceof Error
              ? error.message
              : 'Your account is blocked. Please contact an administrator.'
          );
        }
        throw error;
      }
    },
    [markBlocked]
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    const session = await apiRequest<AuthSession>('/auth/register', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify(payload),
    });
    setStoredToken(session.accessToken);
    setStoredUser(session.user);
    setUser(session.user);
    setIsBlocked(false);
    setHasStoredToken(true);
    setAuthError('');
    return session.user;
  }, []);

  const updateUser = useCallback((updatedUser: AuthUser) => {
    setStoredUser(updatedUser);
    setUser(updatedUser);
    setIsBlocked(false);
    setAuthError('');
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      clearSession();
      return;
    }
    clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) return;

    try {
      const profile = await apiRequest<AuthUser>('/auth/me', { token });
      setStoredUser(profile);
      setUser(profile);
      setIsBlocked(false);
      setHasStoredToken(true);
      setAuthError('');
    } catch (error) {
      if (isBlockedError(error)) {
        markBlocked(
          error instanceof Error
            ? error.message
            : 'Your account is blocked. Please contact an administrator.'
        );
      } else if (isUnauthorizedError(error)) {
        clearSession();
      } else {
        setHasStoredToken(Boolean(getStoredToken()));
        setAuthError(
          error instanceof Error
            ? `Session check failed: ${error.message}. Your session is preserved; please retry.`
            : 'Session check failed. Your session is preserved; please retry.'
        );
      }
    }
  }, [clearSession, markBlocked]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user && user.status === 'active'),
      isBlocked,
      hasStoredToken,
      isSessionDegraded: Boolean(authError && user && hasStoredToken),
      authError,
      login,
      register,
      updateUser,
      logout,
      refreshUser,
    }),
    [
      user,
      isLoading,
      isBlocked,
      hasStoredToken,
      authError,
      login,
      register,
      updateUser,
      logout,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
