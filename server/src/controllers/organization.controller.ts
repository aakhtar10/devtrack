import type { RequestHandler, Response } from "express";

import {
  createOrganizationSchema,
  updateOrganizationSchema,
} from "../validators/organization.validator.js";

import {
  createOrganization,
  listOrganizations,
  getOrganization,
  updateOrganization,
} from "../services/organization.service.js";

import { AppError } from "../utils/app-error.js";

const getUserId = (res: Response): string => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }

  return userId;
};

const getOrganizationContext = (res: Response) => {
  const organizationId: unknown = res.locals.organizationId;
  const role: unknown = res.locals.membershipRole;

  if (
    typeof organizationId !== "string" ||
    (role !== "admin" && role !== "member")
  ) {
    throw new AppError("Organization access required", 403);
  }

  return { organizationId, role };
};

export const create: RequestHandler = async (req, res) => {
  const userId = getUserId(res);

  const input = createOrganizationSchema.parse(req.body);

  const organization = await createOrganization(
    userId,
    input
  );

  res.status(201).json({
    success: true,
    message: "Organization created successfully",
    data: organization,
  });
};

export const list: RequestHandler = async (_req, res) => {
  const userId = getUserId(res);

  const organizations = await listOrganizations(userId);

  res.status(200).json({
    success: true,
    message: "Organizations retrieved successfully",
    data: organizations,
  });
};

export const getById: RequestHandler = async (_req, res) => {
  const { organizationId, role } =
    getOrganizationContext(res);

  const organization = await getOrganization(organizationId);

  res.status(200).json({
    success: true,
    message: "Organization retrieved successfully",
    data: {
      ...organization,
      role,
    },
  });
};

export const update: RequestHandler = async (req, res) => {
  const { organizationId, role } =
    getOrganizationContext(res);

  const input = updateOrganizationSchema.parse(req.body);

  const organization = await updateOrganization(
    organizationId,
    input
  );

  res.status(200).json({
    success: true,
    message: "Organization updated successfully",
    data: {
      ...organization,
      role,
    },
  });
};