import type { RequestHandler, Response } from "express";

import { AppError } from "../utils/app-error.js";

import {
  createIssueSchema,
  updateIssueSchema,
  issueQuerySchema,
  issueIdSchema,
} from "../validators/issue.validator.js";

import {
  createIssue,
  listIssues,
  getIssue,
  updateIssue,
  deleteIssue,
} from "../services/issue.service.js";

function getContext(res: Response) {
  const { userId, organizationId, membershipRole } = res.locals;

  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }

  if (
    typeof organizationId !== "string" ||
    (membershipRole !== "admin" && membershipRole !== "member")
  ) {
    throw new AppError("Organization access required", 403);
  }

  return {
    userId,
    organizationId,
    role: membershipRole as "admin" | "member",
  };
}

export const create: RequestHandler = async (req, res) => {
  const { organizationId, userId } = getContext(res);

  const input = createIssueSchema.parse(req.body);

  const issue = await createIssue(
    organizationId,
    userId,
    input
  );

  res.status(201).json({
    success: true,
    message: "Issue created successfully",
    data: issue,
  });
};

export const list: RequestHandler = async (req, res) => {
  const { organizationId } = getContext(res);

  const query = issueQuerySchema.parse(req.query);

  const issues = await listIssues(organizationId, query);

  res.status(200).json({
    success: true,
    data: issues,
  });
};

export const getById: RequestHandler = async (req, res) => {
  const { organizationId } = getContext(res);

  const issueId = issueIdSchema.parse(req.params.issueId);

  const issue = await getIssue(organizationId, issueId);

  res.status(200).json({
    success: true,
    data: issue,
  });
};

export const update: RequestHandler = async (req, res) => {
  const { organizationId } = getContext(res);

  const issueId = issueIdSchema.parse(req.params.issueId);
  const input = updateIssueSchema.parse(req.body);

  const issue = await updateIssue(
    organizationId,
    issueId,
    input
  );

  res.status(200).json({
    success: true,
    message: "Issue updated successfully",
    data: issue,
  });
};

export const remove: RequestHandler = async (req, res) => {
  const { organizationId, userId, role } = getContext(res);

  const issueId = issueIdSchema.parse(req.params.issueId);

  const result = await deleteIssue(
    organizationId,
    issueId,
    userId,
    role
  );

  res.status(200).json({
    success: true,
    message: "Issue deleted successfully",
    data: result,
  });
};