import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, isDemoMode, setAccessToken } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.post("/auth/refresh", {}).then((payload) => {
      setAccessToken(payload.data.accessToken);
      setUser(payload.data.user);
    }).catch(() => {
      setAccessToken("");
      setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const payload = await api.post("/auth/login", credentials);
    setAccessToken(payload.data.accessToken);
    setUser(payload.data.user);
    return payload.data.user;
  }, []);

  const register = useCallback(async (details) => {
    const payload = await api.post("/auth/register", details);
    setAccessToken(payload.data.accessToken);
    setUser(payload.data.user);
    return payload.data.user;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout", {}).catch(() => {});
    setAccessToken("");
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, isDemoMode }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
