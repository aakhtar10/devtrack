import axios from "axios";
import { env } from "../config/env";


export const AUTH_EXPIRED_EVENT = "devtrack:auth-expired";

let accessToken: string | null = null;

export function setAccessToken(token: string): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function clearAccessToken(): void {
  accessToken = null;
}

export const api = axios.create({
  baseURL: env.VITE_API_URL,
  timeout: 15000,
  allowAbsoluteUrls: false,
  headers: {
    Accept: "application/json",
  },
});

// Request interceptor
api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const token = getAccessToken();

      if (
        error.response?.status === 401 &&
        token &&
        error.config?.headers.get("Authorization") === `Bearer ${token}`
      ) {
        clearAccessToken();

        window.dispatchEvent(
          new Event(AUTH_EXPIRED_EVENT)
        );
      }
    }

    return Promise.reject(error);
  }
);