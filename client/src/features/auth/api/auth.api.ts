import { api } from "@/lib/api";

import type { ApiResponse } from "@/types/api.types";

import type {
  User,
  LoginInput,
  RegisterInput,
  AuthSession,
} from "../types/auth.types";

type LoginResponseData = {
  user: User;
  accessToken?: string;
  token?: string;
};

export async function register(
  input: RegisterInput
): Promise<void> {
  await api.post("/auth/register", input);
}

export async function login(
  input: LoginInput
): Promise<AuthSession> {
  const response = await api.post<
    ApiResponse<LoginResponseData>
  >("/auth/login", input);

  const data = response.data.data;

  const accessToken = data.accessToken ?? data.token;

  if (!accessToken || !data.user) {
    throw new Error("Invalid authentication response");
  }

  return {
    user: data.user,
    accessToken,
  };
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function getMe(): Promise<User> {
  const response = await api.get<
    ApiResponse<User | { user: User }>
  >("/auth/me");

  const data = response.data.data;

  return "user" in data ? data.user : data;
}