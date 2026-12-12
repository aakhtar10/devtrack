import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "./app-error.js";

export const generateToken = (userId: string): string => {
  return jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: userId,
    expiresIn: "1h",
    issuer: "devtrack",
    audience: "devtrack-api",
  });
};

export const verifyToken = (token: string): string => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "devtrack",
      audience: "devtrack-api",
    });

    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(decoded.sub) ||
      typeof decoded.exp !== "number"
    ) {
      throw new AppError("Invalid authentication token", 401);
    }

    return decoded.sub;
  } catch {
    throw new AppError("Invalid or expired authentication token", 401);
  }
};