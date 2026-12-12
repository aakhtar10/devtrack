import { z } from "zod";

import { organizationIdSchema } from "./organization.validator.js";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Project name must contain at least 2 characters")
  .max(100, "Project name must not exceed 100 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(1000, "Description must not exceed 1000 characters");

export const projectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid project ID");

export const createProjectSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.default(""),
});

export const updateProjectSchema = z
  .strictObject({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const projectParamsSchema = z.strictObject({
  orgId: organizationIdSchema,
  projectId: projectIdSchema,
});

export type CreateProjectInput = z.infer<
  typeof createProjectSchema
>;

export type UpdateProjectInput = z.infer<
  typeof updateProjectSchema
>;