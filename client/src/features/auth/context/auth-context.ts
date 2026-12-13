import { createContext } from "react";

import type {
  User,
  LoginInput,
} from "../types/auth.types";

export interface AuthContextValue {
  user: User | null;

  isAuthenticated: boolean;

  isInitializing: boolean;

  login: (input: LoginInput) => Promise<void>;

  logout: () => Promise<void>;
}

export const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);