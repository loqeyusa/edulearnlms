"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { User, AuthState } from "@/types/auth";

interface AuthContextValue extends AuthState {
  login: (accessToken: string, refreshToken: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_STORAGE_KEY = "edulearn_auth";

interface StoredAuth {
  accessToken: string;
  refreshToken: string;
  user: User;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      try {
        const parsed: StoredAuth = JSON.parse(stored);
        setState({
          user: parsed.user,
          accessToken: parsed.accessToken,
          refreshToken: parsed.refreshToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    } else {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    const handleLogout = () => {
      logout();
    };

    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, [logout]);

  const login = useCallback(
    (accessToken: string, refreshToken: string, user: User) => {
      const authData: StoredAuth = { accessToken, refreshToken, user };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      setState({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    },
    []
  );

  const updateUser = useCallback((user: User) => {
    setState((prev) => {
      if (prev.accessToken && prev.refreshToken) {
        const authData: StoredAuth = {
          accessToken: prev.accessToken,
          refreshToken: prev.refreshToken,
          user,
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      }
      return { ...prev, user };
    });
  }, []);

  const setTokens = useCallback((accessToken: string, refreshToken: string) => {
    setState((prev) => {
      if (prev.user) {
        const authData: StoredAuth = {
          accessToken,
          refreshToken,
          user: prev.user,
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      }
      return { ...prev, accessToken, refreshToken };
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        updateUser,
        setTokens,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
