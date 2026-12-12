import type { RequestHandler, Response } from "express";

import {
  createProjectSchema,
  updateProjectSchema,
  projectIdSchema,
} from "../validators/project.validator.js";

import {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
} from "../services/project.service.js";

import { AppError } from "../utils/app-error.js";

const getUserId = (res: Response): string => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }

  return userId;
};

const getOrganizationId = (res: Response): string => {
  const organizationId: unknown = res.locals.organizationId;

  if (typeof organizationId !== "string") {
    throw new AppError("Organization access required", 403);
  }

  return organizationId;
};

// Create project
export const create: RequestHandler = async (req, res) => {
  const userId = getUserId(res);
  const organizationId = getOrganizationId(res);

  const input = createProjectSchema.parse(req.body);

  const project = await createProject(
    organizationId,
    userId,
    input
  );

  res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: project,
  });
};

// List projects
export const list: RequestHandler = async (_req, res) => {
  const organizationId = getOrganizationId(res);

  const projects = await listProjects(organizationId);

  res.status(200).json({
    success: true,
    message: "Projects retrieved successfully",
    data: projects,
  });
};

// Retrieve project
export const getById: RequestHandler = async (req, res) => {
  const organizationId = getOrganizationId(res);

  const projectId = projectIdSchema.parse(
    req.params.projectId
  );

  const project = await getProject(
    organizationId,
    projectId
  );

  res.status(200).json({
    success: true,
    message: "Project retrieved successfully",
    data: project,
  });
};

// Update project
export const update: RequestHandler = async (req, res) => {
  const organizationId = getOrganizationId(res);

  const projectId = projectIdSchema.parse(
    req.params.projectId
  );

  const input = updateProjectSchema.parse(req.body);

  const project = await updateProject(
    organizationId,
    projectId,
    input
  );

  res.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: project,
  });
};

// Delete project and associated issues
export const remove: RequestHandler = async (req, res) => {
  const organizationId = getOrganizationId(res);

  const projectId = projectIdSchema.parse(
    req.params.projectId
  );

  const result = await deleteProject(
    organizationId,
    projectId
  );

  res.status(200).json({
    success: true,
    message: "Project deleted successfully",
    data: result,
  });
};