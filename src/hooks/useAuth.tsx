import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  localSignUp,
  localSignIn,
  localSignOut,
  localResetPassword,
  localGetCurrentUser,
  localEnsureTestUser,
  LocalUser,
} from '../services/local/localAuth';

interface AuthContextType {
  user: LocalUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  logout: async () => {},
  resetPassword: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (__DEV__) {
        await localEnsureTestUser();
      }
      const u = await localGetCurrentUser();
      if (!cancelled) {
        setUser(u);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const u = await localSignIn(email, password);
    setUser(u);
  };

  const signUp = async (email: string, password: string) => {
    const u = await localSignUp(email, password);
    setUser(u);
  };

  const logout = async () => {
    await localSignOut();
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    await localResetPassword(email);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context;
}
