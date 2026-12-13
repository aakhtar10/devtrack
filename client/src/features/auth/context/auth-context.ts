import { createContext } from "react";

import type {
  User,
  LoginInput,
} from "../types/auth.types";

export interface AuthContextValue {
  user: User | null;

  isAuthenticated: boolean;

  login: (input: LoginInput) => Promise<void>;

  logout: () => void;
}

export const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);