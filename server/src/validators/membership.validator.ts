import { z } from "zod";
import { organizationIdSchema } from "./organization.validator.js";

export const inviteMemberSchema = z.strictObject({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email is too long")
    .pipe(z.email({ error: "Invalid email address" })),
});

export const membershipIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid membership ID");

export const membershipParamsSchema = z.strictObject({
  membershipId: membershipIdSchema,
});

export const organizationInvitationParamsSchema = z.strictObject({
  orgId: organizationIdSchema,
  membershipId: membershipIdSchema,
});

export type InviteMemberInput = z.infer<
  typeof inviteMemberSchema
>;