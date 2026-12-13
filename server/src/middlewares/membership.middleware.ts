import type { RequestHandler } from "express";

import { MembershipModel } from "../models/membership.model.js";
import { organizationIdSchema } from "../validators/organization.validator.js";
import { AppError } from "../utils/app-error.js";

export const requireMembership: RequestHandler = async (
  req,
  res,
  next
) => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }

  const organizationId = organizationIdSchema.parse(
    req.params.orgId
  );

  const membership = await MembershipModel.findOne({
    organization: organizationId,
    user: userId,
    status: "active",
  });

  if (!membership) {
    throw new AppError("Organization not found", 404);
  }

  res.locals.organizationId = organizationId;
  res.locals.membershipId = membership._id.toString();
  res.locals.membershipRole = membership.role;

  next();
};

export const requireAdmin: RequestHandler = (
  _req,
  res,
  next
) => {
  if (res.locals.membershipRole !== "admin") {
    throw new AppError("Admin access required", 403);
  }

  next();
};