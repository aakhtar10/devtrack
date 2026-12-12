import { z } from "zod";

const nameSchema = z
  .string()
  .trim()
  .min(2, "Organization name must contain at least 2 characters")
  .max(100, "Organization name must not exceed 100 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(1000, "Description must not exceed 1000 characters");

export const organizationIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid organization ID");

export const createOrganizationSchema = z.strictObject({
  name: nameSchema,
  description: descriptionSchema.default(""),
});

export const updateOrganizationSchema = z
  .strictObject({
    name: nameSchema.optional(),
    description: descriptionSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided",
    }
  );

export const organizationParamsSchema = z.strictObject({
  orgId: organizationIdSchema,
});

export type CreateOrganizationInput = z.infer<
  typeof createOrganizationSchema
>;

export type UpdateOrganizationInput = z.infer<
  typeof updateOrganizationSchema
>;