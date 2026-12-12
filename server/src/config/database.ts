import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDatabase = async (): Promise<void> => {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log("MongoDB connected successfully");
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();

  console.log("MongoDB disconnected successfully");
};