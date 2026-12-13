import { z } from "zod";

import {
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
} from "../types/issue.types";

const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ID");

const issueTitleSchema = z
  .string()
  .trim()
  .min(3, "Title must contain at least 3 characters")
  .max(150, "Title cannot exceed 150 characters");

const issueDescriptionSchema = z
  .string()
  .trim()
  .max(5000, "Description cannot exceed 5000 characters");

export const issueStatusSchema = z.enum(ISSUE_STATUSES);

export const issuePrioritySchema = z.enum(ISSUE_PRIORITIES);

export const createIssueSchema = z.strictObject({
  projectId: objectIdSchema,

  title: issueTitleSchema,

  description: issueDescriptionSchema,

  status: issueStatusSchema,

  priority: issuePrioritySchema,

  assigneeId: objectIdSchema.nullable(),
});

export const updateIssueSchema = z
  .strictObject({
    title: issueTitleSchema.optional(),

    description: issueDescriptionSchema.optional(),

    status: issueStatusSchema.optional(),

    priority: issuePrioritySchema.optional(),

    assigneeId: objectIdSchema.nullable().optional(),
  })
  .refine(
    (data) =>
      Object.values(data).some(
        (value) => value !== undefined
      ),
    {
      message: "At least one field must be provided",
    }
  );

export type CreateIssueFormValues = z.infer<
  typeof createIssueSchema
>;

export type UpdateIssueFormValues = z.infer<
  typeof updateIssueSchema
>;