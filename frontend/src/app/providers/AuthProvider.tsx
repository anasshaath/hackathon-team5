import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { LoginRequest, RegisterRequest, SafeUser, Role } from "@shared/api.types";
import { RoleMismatchError } from '@/features/auth/auth.errors';
import { fetchCurrentUser, loginRequest, logoutRequest, registerRequest } from "@/features/auth/auth.api";
import { ApiRequestError } from "@/lib/api";

// "loading": asking /auth/me. "ready": signed in (user) or signed out (null).
// "error": /auth/me failed for a reason other than 401 (network or 500), so show a retry.
type Status = "loading" | "ready" | "error";

interface AuthContextValue {
  status: Status;
  user: SafeUser | null;
  login: (body: LoginRequest, expectedRole?: Role) => Promise<SafeUser>;
  register: (body: RegisterRequest) => Promise<SafeUser>;
  logout: () => Promise<void>;
  retry: () => void;
  updateUser: (user: SafeUser) => void;
  revision: number;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<SafeUser | null>(null);
  const generation = useRef(0);
  const [revision, setRevision] = useState(0);

  const updateUser = useCallback((current: SafeUser) => {
    generation.current++;
    setUser(current);
    setStatus('ready');
    setRevision(value => value + 1);
  }, []);

  const restore = useCallback(() => {
    const request = ++generation.current;
    setStatus("loading");
    fetchCurrentUser()
      .then((current) => {
        if (request !== generation.current) return;
        setUser(current);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (request !== generation.current) return;
        if (error instanceof ApiRequestError && error.status === 401) {
          setUser(null);
          setStatus("ready");
        } else {
          setStatus("error");
        }
      });
  }, []);

  useEffect(restore, [restore]);
  useEffect(() => {
    const expired = () => { generation.current++; setUser(null); setStatus('ready'); setRevision(value => value + 1); };
    window.addEventListener('lms:session-expired', expired);
    return () => window.removeEventListener('lms:session-expired', expired);
  }, []);

  const login = useCallback(async (body: LoginRequest, expectedRole?: Role) => {
    const current = await loginRequest(body);
    if (expectedRole && current.role !== 'admin' && current.role !== expectedRole) {
      try { await logoutRequest(); }
      catch { updateUser(current); throw new Error('Your account was signed in, but could not be signed out. Retry logout.'); }
      setUser(null);
      setStatus('ready');
      throw new RoleMismatchError(current.role);
    }
    updateUser(current);
    return current;
  }, [updateUser]);

  const register = useCallback(async (body: RegisterRequest) => {
    const current = await registerRequest(body);
    updateUser(current);
    return current;
  }, [updateUser]);

  // Clear private state only after the backend confirmed; on failure the caller shows a retry.
  const logout = useCallback(async () => {
    await logoutRequest();
    generation.current++;
    setUser(null);
    setStatus('ready');
    setRevision(value => value + 1);
  }, []);

  const value = useMemo(
    () => ({ status, user, login, register, logout, retry: restore, updateUser, revision }),
    [status, user, login, register, logout, restore, updateUser, revision],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
