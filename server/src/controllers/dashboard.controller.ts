import type { RequestHandler } from "express";

import { getDashboardStats } from "../services/dashboard.service.js";
import { AppError } from "../utils/app-error.js";

export const getStats: RequestHandler = async (_req, res) => {
  const { organizationId } = res.locals;

  if (typeof organizationId !== "string") {
    throw new AppError("Organization access required", 403);
  }

  const stats = await getDashboardStats(organizationId);

  res.status(200).json({
    success: true,
    data: stats,
  });
};