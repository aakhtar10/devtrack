import axios from "axios";

import { env } from "@/config/env";

export const AUTH_EXPIRED_EVENT =
  "devtrack:auth-expired";

export const api = axios.create({
  baseURL: env.VITE_API_URL,

  timeout: 15000,

  allowAbsoluteUrls: false,

  withCredentials: true,

  headers: {
    Accept: "application/json",
    "X-DevTrack-CSRF": "1",
  },
});

api.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      const url = error.config?.url;

      if (
        url !== "/auth/login" &&
        url !== "/auth/register" &&
        url !== "/auth/me" &&
        url !== "/auth/logout"
      ) {
        window.dispatchEvent(
          new Event(AUTH_EXPIRED_EVENT)
        );
      }
    }

    return Promise.reject(error);
  }
);