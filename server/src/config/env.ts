import "dotenv/config";
import { z } from "zod";
import process from "node:process";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  MONGODB_URI: z
    .string()
    .regex(/^mongodb(?:\+srv)?:\/\/.+/, {
      message: "A valid MongoDB connection URI is required",
    }),

  CLIENT_URL: z
    .string()
    .url()
    .refine((value) => /^https?:\/\//.test(value))
    .default("http://localhost:5173"),

  JWT_SECRET: z.string().min(64, {
    message: "JWT_SECRET must contain at least 64 characters",
  }),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:");

  for (const issue of result.error.issues) {
    console.error(`${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

export const env = result.data;