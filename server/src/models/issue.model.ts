import { Schema, model, type InferSchemaType } from "mongoose";

export const ISSUE_STATUSES = [
  "open",
  "in_progress",
  "done",
] as const;

export const ISSUE_PRIORITIES = [
  "low",
  "medium",
  "high",
  "urgent",
] as const;

const issueSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      immutable: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: [...ISSUE_STATUSES],
      required: true,
      default: "open",
    },

    priority: {
      type: String,
      enum: [...ISSUE_PRIORITIES],
      required: true,
      default: "medium",
    },
  },
  {
    timestamps: true,
  }
);

issueSchema.index({ project: 1, updatedAt: -1 });

issueSchema.index({
  project: 1,
  status: 1,
  priority: 1,
});

issueSchema.index({
  project: 1,
  assignee: 1,
});

export type Issue = InferSchemaType<typeof issueSchema>;

export const IssueModel = model("Issue", issueSchema);