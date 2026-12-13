import { z } from "zod";

export const organizationRoleSchema = z.enum([
  "admin",
  "member",
]);

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Please enter a valid email address"));

export const inviteMemberSchema = z.object({
  email: emailSchema,
});

export const updateMembershipRoleSchema = z.object({
  role: organizationRoleSchema,
});

export type InviteMemberFormValues = z.infer<
  typeof inviteMemberSchema
>;

export type UpdateMembershipRoleFormValues = z.infer<
  typeof updateMembershipRoleSchema
>;