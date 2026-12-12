import { z } from "zod";
import { Buffer } from "node:buffer";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long")
  .pipe(z.email({ error: "Invalid email address" }));

const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    {
      message: "Password must not exceed 72 bytes",
    }
  );

export const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name must not exceed 50 characters"),

  email: emailSchema,

  password: passwordSchema.refine(
    (password) => Array.from(password).length >= 15,
    {
      message: "Password must contain at least 15 characters",
    }
  ),
});

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

export type LoginInput = z.infer<typeof loginSchema>;