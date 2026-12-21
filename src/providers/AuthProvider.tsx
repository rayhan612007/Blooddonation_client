"use client";

import React, { createContext, useCallback, useContext, useMemo } from "react";
import { authClient, signIn, signUp, useSession } from "@/app/lib/auth-client";
import { setStoredToken } from "@/lib/api";
import type { AuthUser, RegisterPayload } from "@/types/auth";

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

function toAuthUser(data: unknown): AuthUser | null {
  if (!data || typeof data !== "object") return null;
  const u = data as Record<string, unknown>;
  const id = typeof u.id === "string" ? u.id : "";
  const email = typeof u.email === "string" ? u.email : "";
  const name = typeof u.name === "string" ? u.name : "";
  if (!id || !email) return null;
  const role = u.role === "admin" || u.role === "volunteer" || u.role === "donor" ? u.role : "donor";
  const status = u.status === "blocked" ? "blocked" : "active";
  return {
    id,
    email,
    name,
    avatar: typeof u.image === "string" ? u.image : typeof u.avatar === "string" ? u.avatar : undefined,
    image: typeof u.image === "string" ? u.image : undefined,
    role,
    status,
    bloodGroup: typeof u.bloodGroup === "string" ? u.bloodGroup : undefined,
    district: typeof u.district === "string" ? u.district : undefined,
    upazila: typeof u.upazila === "string" ? u.upazila : undefined,
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const r = error as { message?: unknown; error?: { message?: unknown } };
    if (typeof r.message === "string" && r.message) return r.message;
    if (typeof r.error?.message === "string" && r.error.message) return r.error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, error, refetch } = useSession();

  const user = useMemo(() => toAuthUser(session?.user), [session]);
  const authError = error ? getErrorMessage(error, "Authentication error") : "";

  const sessionData = session as
    | { session?: { token?: unknown }; token?: unknown }
    | null
    | undefined;
  const betterAuthToken =
    typeof sessionData?.session?.token === "string"
      ? sessionData.session.token
      : typeof sessionData?.token === "string"
        ? sessionData.token
        : null;
  if (typeof window !== "undefined") {
    setStoredToken(betterAuthToken);
  }

  const login = useCallback(async (email: string, password: string) => {
    const res = await signIn.email({ email, password });
    if (res.error) throw new Error(res.error.message || "Unable to log in");
    const loginData = res.data as
      | { token?: unknown; session?: { token?: unknown } }
      | null
      | undefined;
    const token =
      typeof loginData?.session?.token === "string"
        ? loginData.session.token
        : typeof loginData?.token === "string"
          ? loginData.token
          : null;
    if (token) setStoredToken(token);
    const u = toAuthUser(res.data?.user);
    if (!u) throw new Error("Unable to load user session");
    return u;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await signUp.email({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      image: payload.avatar || payload.image,
      bloodGroup: payload.bloodGroup,
      district: payload.district,
      upazila: payload.upazila,
    });
    if (res.error) throw new Error(res.error.message || "Unable to create account");
    const registerData = res.data as
      | { token?: unknown; session?: { token?: unknown } }
      | null
      | undefined;
    const token =
      typeof registerData?.session?.token === "string"
        ? registerData.session.token
        : typeof registerData?.token === "string"
          ? registerData.token
          : null;
    if (token) setStoredToken(token);
    const u = toAuthUser(res.data?.user);
    if (!u) throw new Error("Unable to load user session");
    return u;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      setStoredToken(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const updateUser = useCallback(() => {
    void refetch();
  }, [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: isPending,
      isAuthenticated: Boolean(user && user.status === "active"),
      isBlocked: user?.status === "blocked",
      hasStoredToken: Boolean(session),
      isSessionDegraded: Boolean(authError && user),
      authError,
      login,
      register,
      updateUser,
      logout,
      refreshUser,
    }),
    [user, isPending, session, authError, login, register, updateUser, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
