import { z } from "zod";

const organizationNameSchema = z
  .string()
  .trim()
  .min(2, "Organization name must contain at least 2 characters")
  .max(100, "Organization name cannot exceed 100 characters");

const organizationDescriptionSchema = z
  .string()
  .trim()
  .max(500, "Description cannot exceed 500 characters");

export const createOrganizationSchema = z.object({
  name: organizationNameSchema,
  description: organizationDescriptionSchema,
});

export const updateOrganizationSchema = z
  .object({
    name: organizationNameSchema.optional(),
    description: organizationDescriptionSchema.optional(),
  })
  .refine(
    (data) => Object.values(data).some(
      (value) => value !== undefined
    ),
    {
      message: "At least one field must be provided",
    }
  );

export type CreateOrganizationFormValues = z.infer<
  typeof createOrganizationSchema
>;

export type UpdateOrganizationFormValues = z.infer<
  typeof updateOrganizationSchema
>;