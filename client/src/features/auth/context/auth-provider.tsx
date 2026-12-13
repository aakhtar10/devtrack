import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import type { PropsWithChildren } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AUTH_EXPIRED_EVENT } from "@/lib/api";

import { AuthContext } from "./auth-context";

import {
  login as loginRequest,
  logout as logoutRequest,
  getMe,
} from "../api/auth.api";

import type {
  User,
  LoginInput,
} from "../types/auth.types";

export function AuthProvider({
  children,
}: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);

  const [isInitializing, setIsInitializing] =
    useState(true);

  const queryClient = useQueryClient();

  // Restore authentication on page reload
  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        const currentUser = await getMe();

        if (active) {
          setUser(currentUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  // Clear local authentication state
  const clearSession = useCallback(() => {
    setUser(null);

    queryClient.clear();
  }, [queryClient]);

  // Login
  const login = useCallback(
  async (input: LoginInput): Promise<void> => {
    await loginRequest(input);

    // Verify that cookie-based authentication works
    const currentUser = await getMe();

    queryClient.clear();

    setUser(currentUser);
  },
  [queryClient]
);

  // Logout
  const logout = useCallback(async () => {
    try {
      await logoutRequest();

      clearSession();
    } catch {
      toast.error(
        "Unable to log out. Please try again."
      );
    }
  }, [clearSession]);

  // Handle expired authentication
  useEffect(() => {
    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      clearSession
    );

    return () => {
      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        clearSession
      );
    };
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      isInitializing,
      login,
      logout,
    }),
    [user, isInitializing, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}