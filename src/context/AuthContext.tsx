"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { User, UserRole } from "@/lib/types";
import { api } from "@/lib/apiClient";

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => Promise<User | null>;
  signup: (email: string, password: string, name: string, role: UserRole) => Promise<User | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    api.auth
      .me()
      .then(({ user: current }) => setUser(current))
      .catch(() => setUser(null))
      .finally(() => setMounted(true));
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { user: loggedIn } = await api.auth.login(email, password);
      setUser(loggedIn);
      return loggedIn;
    } catch {
      return null;
    }
  };

  const signup = async (email: string, password: string, name: string, role: UserRole) => {
    try {
      const { user: created } = await api.auth.signup(email, password, name, role);
      setUser(created);
      return created;
    } catch {
      return null;
    }
  };

  const logout = async () => {
    await api.auth.logout().catch(() => undefined);
    setUser(null);
  };

  if (!mounted) return null;

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
