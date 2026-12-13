import { z } from "zod";

import {
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
} from "../models/issue.model.js";

import { organizationIdSchema } from "./organization.validator.js";
import { projectIdSchema } from "./project.validator.js";

export const issueIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid issue ID");

const assigneeIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid assignee ID");

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must contain at least 3 characters")
  .max(150, "Title must not exceed 150 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(5000, "Description must not exceed 5000 characters");

// Create issue
export const createIssueSchema = z.strictObject({
  projectId: projectIdSchema,

  title: titleSchema,

  description: descriptionSchema.default(""),

  status: z.enum(ISSUE_STATUSES).default("open"),

  priority: z.enum(ISSUE_PRIORITIES).default("medium"),

  assigneeId: assigneeIdSchema.nullable().default(null),
});

// Update issue
export const updateIssueSchema = z
  .strictObject({
    title: titleSchema.optional(),

    description: descriptionSchema.optional(),

    status: z.enum(ISSUE_STATUSES).optional(),

    priority: z.enum(ISSUE_PRIORITIES).optional(),

    assigneeId: assigneeIdSchema.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

// Search and filter issues
export const issueQuerySchema = z.strictObject({
  search: z.string().trim().max(150).optional(),

  projectId: projectIdSchema.optional(),

  status: z.enum(ISSUE_STATUSES).optional(),

  priority: z.enum(ISSUE_PRIORITIES).optional(),

  assigneeId: z
    .union([
      assigneeIdSchema,
      z.literal("unassigned"),
    ])
    .optional(),
});

// Route parameter validation
export const issueParamsSchema = z.strictObject({
  orgId: organizationIdSchema,
  issueId: issueIdSchema,
});

// Inferred TypeScript types
export type CreateIssueInput = z.infer<
  typeof createIssueSchema
>;

export type UpdateIssueInput = z.infer<
  typeof updateIssueSchema
>;

export type IssueQuery = z.infer<
  typeof issueQuerySchema
>;