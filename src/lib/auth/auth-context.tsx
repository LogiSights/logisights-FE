"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@/types/models";
import { api, request, SESSION_ENDED_EVENT } from "@/lib/api/client";
import { toKenyanPhone } from "@/lib/phone";
import type { RegisterValues } from "./schemas";

interface AuthContextValue {
  user: User | null;
  /** False until we know whether someone is signed in. */
  isHydrated: boolean;
  /** True when the server could not be asked who is signed in. */
  isUnreachable: boolean;
  retry: () => void;
  login: (email: string, password: string) => Promise<User>;
  /** Signs in too, unless the account has to be approved first. */
  register: (values: RegisterValues) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type Session = { status: "loading" | "ready" | "unreachable"; user: User | null };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading", user: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    // A sign-in that finishes first is newer than this answer, so it wins.
    const settle = (next: Session) =>
      setSession((existing) => (current && existing.status === "loading" ? next : existing));
    request<{ user: User | null }>("/api/session").then(
      ({ user }) => settle({ status: "ready", user }),
      () => settle({ status: "unreachable", user: null })
    );
    return () => {
      current = false;
    };
  }, [attempt]);

  useEffect(() => {
    const end = () => setSession({ status: "ready", user: null });
    window.addEventListener(SESSION_ENDED_EVENT, end);
    return () => window.removeEventListener(SESSION_ENDED_EVENT, end);
  }, []);

  const retry = useCallback(() => {
    setSession({ status: "loading", user: null });
    setAttempt((count) => count + 1);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { user } = await request<{ user: User }>("/api/session", "POST", { email, password });
    setSession({ status: "ready", user });
    return user;
  }, []);

  const register = useCallback(
    async (values: RegisterValues) => {
      const created = await api<User>("/auth/register", "POST", {
        name: values.fullName,
        email: values.email,
        phone: toKenyanPhone(values.phone),
        password: values.password,
        role: values.role,
        baseCity: values.role === "DRIVER" ? values.baseCity : null,
      });
      if (created.status === "PENDING") return created;
      return login(values.email, values.password);
    },
    [login]
  );

  const logout = useCallback(async () => {
    await request("/api/session", "DELETE");
    setSession({ status: "ready", user: null });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session.user,
        isHydrated: session.status !== "loading",
        isUnreachable: session.status === "unreachable",
        retry,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
