import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { LoginRequest, RegisterRequest, SafeUser } from "@shared/api.types";
import { fetchCurrentUser, loginRequest, logoutRequest, registerRequest } from "@/features/auth/auth.api";
import { ApiRequestError } from "@/lib/api";

// "loading": asking /auth/me. "ready": signed in (user) or signed out (null).
// "error": /auth/me failed for a reason other than 401 (network or 500), so show a retry.
type Status = "loading" | "ready" | "error";

interface AuthContextValue {
  status: Status;
  user: SafeUser | null;
  login: (body: LoginRequest) => Promise<SafeUser>;
  register: (body: RegisterRequest) => Promise<SafeUser>;
  logout: () => Promise<void>;
  retry: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<SafeUser | null>(null);

  const restore = useCallback(() => {
    setStatus("loading");
    fetchCurrentUser()
      .then((current) => {
        setUser(current);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof ApiRequestError && error.status === 401) {
          setUser(null);
          setStatus("ready");
        } else {
          setStatus("error");
        }
      });
  }, []);

  useEffect(restore, [restore]);

  const login = useCallback(async (body: LoginRequest) => {
    const current = await loginRequest(body);
    setUser(current);
    setStatus("ready");
    return current;
  }, []);

  const register = useCallback(async (body: RegisterRequest) => {
    const current = await registerRequest(body);
    setUser(current);
    setStatus("ready");
    return current;
  }, []);

  // Clear private state only after the backend confirmed; on failure the caller shows a retry.
  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ status, user, login, register, logout, retry: restore }),
    [status, user, login, register, logout, restore],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
