import mongoose, {
  type Types,
  type ClientSession,
} from "mongoose";

import { IssueModel } from "../models/issue.model.js";
import { ProjectModel } from "../models/project.model.js";
import { MembershipModel } from "../models/membership.model.js";

import { AppError } from "../utils/app-error.js";

import type {
  CreateIssueInput,
  UpdateIssueInput,
  IssueQuery,
} from "../validators/issue.validator.js";

// Standardize issue responses
const toPublicIssue = (issue: {
  _id: Types.ObjectId;
  title: string;
  description?: string | null;
  project: Types.ObjectId;
  createdBy: Types.ObjectId;
  assignee?: Types.ObjectId | null;
  status: string;
  priority: string;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: issue._id.toString(),
  title: issue.title,
  description: issue.description ?? "",
  projectId: issue.project.toString(),
  createdBy: issue.createdBy.toString(),
  assigneeId: issue.assignee?.toString() ?? null,
  status: issue.status,
  priority: issue.priority,
  createdAt: issue.createdAt,
  updatedAt: issue.updatedAt,
});

// Retrieve project IDs belonging to an organization
const getOrganizationProjectIds = async (
  organizationId: string,
  projectId?: string
) => {
  const projects = await ProjectModel.find({
    organization: organizationId,
    ...(projectId ? { _id: projectId } : {}),
  }).select("_id");

  if (projectId && projects.length === 0) {
    throw new AppError("Project not found", 404);
  }

  return projects.map((project) => project._id);
};

// Verify that an assignee is an active organization member
const validateAssignee = async (
  organizationId: string,
  assigneeId: string | null,
  session?: ClientSession
): Promise<void> => {
  if (assigneeId === null) return;

  const query = MembershipModel.exists({
    organization: organizationId,
    user: assigneeId,
    status: "active",
  });

  if (session) {
    query.session(session);
  }

  const membership = await query;

  if (!membership) {
    throw new AppError(
      "Assignee must be an active organization member",
      400
    );
  }
};

// Escape regex special characters for literal search
const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create issue
export const createIssue = async (
  organizationId: string,
  userId: string,
  input: CreateIssueInput
) => {
  return mongoose.connection.transaction(async (session) => {
    const project = await ProjectModel.findOneAndUpdate(
      {
        _id: input.projectId,
        organization: organizationId,
      },
      {
        $inc: { __v: 1 },
      },
      {
        session,
        returnDocument: "after",
      }
    );

    if (!project) {
      throw new AppError("Project not found", 404);
    }

    await validateAssignee(
      organizationId,
      input.assigneeId,
      session
    );

    const issue = new IssueModel({
      title: input.title,
      description: input.description,
      project: project._id,
      createdBy: userId,
      assignee: input.assigneeId,
      status: input.status,
      priority: input.priority,
    });

    await issue.save({ session });

    return toPublicIssue(issue);
  });
};

// List, search and filter issues
export const listIssues = async (
  organizationId: string,
  query: IssueQuery
) => {
  const projectIds = await getOrganizationProjectIds(
    organizationId,
    query.projectId
  );

  const searchRegex = query.search
    ? new RegExp(escapeRegex(query.search), "i")
    : undefined;

  const filter = {
    project: { $in: projectIds },

    ...(query.status && {
      status: query.status,
    }),

    ...(query.priority && {
      priority: query.priority,
    }),

    ...(query.assigneeId !== undefined && {
      assignee:
        query.assigneeId === "unassigned"
          ? null
          : query.assigneeId,
    }),

    ...(searchRegex && {
      $or: [
        { title: searchRegex },
        { description: searchRegex },
      ],
    }),
  };

  const issues = await IssueModel.find(filter).sort({
    updatedAt: -1,
  });

  return issues.map(toPublicIssue);
};

// Retrieve individual issue
export const getIssue = async (
  organizationId: string,
  issueId: string
) => {
  const projectIds = await getOrganizationProjectIds(
    organizationId
  );

  const issue = await IssueModel.findOne({
    _id: issueId,
    project: { $in: projectIds },
  });

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  return toPublicIssue(issue);
};

// Update issue
export const updateIssue = async (
  organizationId: string,
  issueId: string,
  input: UpdateIssueInput
) => {
  const projectIds = await getOrganizationProjectIds(
    organizationId
  );

  const { assigneeId, ...updates } = input;

  if (assigneeId !== undefined) {
    await validateAssignee(
      organizationId,
      assigneeId
    );
  }

  const changes = {
    ...updates,

    ...(assigneeId !== undefined && {
      assignee: assigneeId,
    }),
  };

  const issue = await IssueModel.findOneAndUpdate(
    {
      _id: issueId,
      project: { $in: projectIds },
    },
    {
      $set: changes,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  return toPublicIssue(issue);
};

// Delete issue
export const deleteIssue = async (
  organizationId: string,
  issueId: string,
  userId: string,
  role: "admin" | "member"
) => {
  const projectIds = await getOrganizationProjectIds(
    organizationId
  );

  const issue = await IssueModel.findOne({
    _id: issueId,
    project: { $in: projectIds },
  });

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  if (
    role !== "admin" &&
    issue.createdBy.toString() !== userId
  ) {
    throw new AppError(
      "You can only delete issues you created",
      403
    );
  }

  const deletedIssue = await IssueModel.findOneAndDelete({
    _id: issueId,
    project: { $in: projectIds },
    ...(role !== "admin" && {
      createdBy: userId,
    }),
  });

  if (!deletedIssue) {
    throw new AppError("Issue not found", 404);
  }

  return {
    id: deletedIssue._id.toString(),
  };
};