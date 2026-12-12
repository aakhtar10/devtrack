import type { RequestHandler } from "express";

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

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);

  const result = await registerUser(input);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: result,
  });
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);

  const result = await loginUser(input);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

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