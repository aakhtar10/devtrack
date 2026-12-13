import type {
  RequestHandler,
  CookieOptions,
} from "express";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/auth.service.js";

import { AppError } from "../utils/app-error.js";
import { env } from "../config/env.js";

const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
};

// Register
export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);

  const result = await registerUser(input);

  if (req.get("X-DevTrack-CSRF") === "1") {
    res.cookie("devtrack_session", result.token, {
      ...sessionCookieOptions,
      maxAge: 60 * 60 * 1000,
    });
  }

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: result,
  });
};

// Login
export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);

  const result = await loginUser(input);

  if (req.get("X-DevTrack-CSRF") === "1") {
    res.cookie("devtrack_session", result.token, {
      ...sessionCookieOptions,
      maxAge: 60 * 60 * 1000,
    });
  }

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

// Logout
export const logout: RequestHandler = (req, res) => {
  if (req.get("X-DevTrack-CSRF") !== "1") {
    throw new AppError("Invalid logout request", 403);
  }

  res.clearCookie(
    "devtrack_session",
    sessionCookieOptions
  );

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// Get current user
export const getMe: RequestHandler = async (_req, res) => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }

  const user = await getCurrentUser(userId);

  res.status(200).json({
    success: true,
    message: "User profile retrieved successfully",
    data: user,
  });
};