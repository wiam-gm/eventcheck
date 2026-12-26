import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { getStoredToken, registerAuthUnauthorizedHandler, setStoredToken } from '../api/client';
import { ENV, ROLES, STORAGE_KEYS } from '../utils/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.USER_PROFILE);
    } catch {
      // ignore storage errors
    }
    setUser(null);
  }, []);

  const persistSession = useCallback(({ token, user: profile }) => {
    if (token) setStoredToken(token);
    if (profile) {
      setUser(profile);
      try {
        localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  useEffect(() => {
    registerAuthUnauthorizedHandler(() => {
      clearSession();
    });
    return () => registerAuthUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const token = getStoredToken();
      if (!token && !ENV.AUTH_USE_COOKIES) {
        if (active) setIsInitializing(false);
        return;
      }
      try {
        const profile = await authApi.getMe();
        if (active && profile) {
          setUser(profile);
          try {
            localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
          } catch {
            // ignore
          }
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setIsInitializing(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const result = await authApi.login(credentials);
      persistSession(result);
      return result.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const result = await authApi.register(payload);
      persistSession(result);
      return result.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    await authApi.logout();
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(user),
      isParticipant: user?.role === ROLES.PARTICIPANT,
      isOrganizer: user?.role === ROLES.ORGANIZER,
      isInitializing,
      login,
      register,
      logout,
    }),
    [user, isInitializing, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
