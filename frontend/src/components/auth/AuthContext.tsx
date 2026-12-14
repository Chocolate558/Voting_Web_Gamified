import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { type UserProps, type LoginProps, authApi } from "../../api/authApi";

interface AuthContextProps {
  user: UserProps | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginProps) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | null>(null);

export function AuthProvider({ children } : { children: ReactNode }) {
  const [user, setUser] = useState<UserProps | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // start true

  useEffect(() => {
    let cancelled = false;

    async function fetchUserInfo() {
      try {
        const res = await authApi.getMe();
        if (!cancelled) setUser(res.data.user);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    fetchUserInfo();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (payload: LoginProps) => {
    await authApi.login(payload);
    const res = await authApi.getMe();
    setUser(res.data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      // navigate("/");
    }
  }, []);

  return (
    <AuthContext.Provider 
      value={{ user, isAuthenticated: !!user, isLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return ctx;
}