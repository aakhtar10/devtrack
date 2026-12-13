import type { RequestHandler } from "express";

import { verifyToken } from "../utils/jwt.js";
import { AppError } from "../utils/app-error.js";
import { UserModel } from "../models/user.model.js";

export const authenticate: RequestHandler = async (
  req,
  res,
  next
) => {
  const authorization = req.get("authorization");

  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];

  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const userId = verifyToken(token);

  const userExists = await UserModel.exists({
    _id: userId,
  });

  if (!userExists) {
    throw new AppError("User no longer exists", 401);
  }

  res.locals.userId = userId;

  next();
};