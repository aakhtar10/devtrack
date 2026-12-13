import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z
    .url()
    .refine(
      (url) => /^https?:\/\//i.test(url),
      "API URL must use HTTP or HTTPS"
    )
    .transform((url) => url.replace(/\/+$/, "")),
});

const parsedEnv = envSchema.safeParse({
  VITE_API_URL: import.meta.env.VITE_API_URL,
});

if (!parsedEnv.success) {
  console.error(
    "Invalid frontend environment variables:",
    parsedEnv.error.flatten().fieldErrors
  );

  throw new Error("Invalid frontend environment configuration");
}

export const env = parsedEnv.data;