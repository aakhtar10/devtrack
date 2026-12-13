import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import type { PropsWithChildren } from "react";

import { useQueryClient } from "@tanstack/react-query";

import {
  setAccessToken,
  clearAccessToken,
  AUTH_EXPIRED_EVENT,
} from "@/lib/api";

import { AuthContext } from "./auth-context";

import { login as loginRequest } from "../api/auth.api";

import type {
  User,
  LoginInput,
} from "../types/auth.types";

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);

  const queryClient = useQueryClient();

  const login = useCallback(
    async (input: LoginInput): Promise<void> => {
      const session = await loginRequest(input);

      queryClient.clear();

      setAccessToken(session.accessToken);

      setUser(session.user);
    },
    [queryClient]
  );

  const logout = useCallback(() => {
    clearAccessToken();

    setUser(null);

    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, logout);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, logout);
    };
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      logout,
    }),
    [user, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}