import bcrypt from "bcryptjs";
import type { Types } from "mongoose";

import { UserModel } from "../models/user.model.js";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";
import { AppError } from "../utils/app-error.js";
import { generateToken } from "../utils/jwt.js";

const SALT_ROUNDS = 12;

// Return only public user information
const toPublicUser = (user: {
  _id: Types.ObjectId;
  name: string;
  email: string;
}) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await UserModel.exists({
    email: input.email,
  });

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  try {
    const user = await UserModel.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const token = generateToken(user._id.toString());

    return {
      user: toPublicUser(user),
      token,
    };
  } catch (error: unknown) {
    // Handle concurrent duplicate registrations
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }
};

export const loginUser = async (input: LoginInput) => {
  const user = await UserModel.findOne({
    email: input.email,
  }).select("+passwordHash");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken(user._id.toString());

  return {
    user: toPublicUser(user),
    token,
  };
};

export const getCurrentUser = async (userId: string) => {
  const user = await UserModel.findById(userId);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  return toPublicUser(user);
};