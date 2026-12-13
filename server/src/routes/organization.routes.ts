import { Router } from "express";

import {
  create,
  list,
  getById,
  update,
} from "../controllers/organization.controller.js";
import { organizationMembershipRouter } from "./membership.routes.js";
import { projectRouter } from "./project.routes.js";
import { authenticate } from "../middlewares/auth.middleware.js";

import {
  requireMembership,
  requireAdmin,
} from "../middlewares/membership.middleware.js";
import issueRouter from "./issue.routes.js";
import dashboardRouter from "./dashboard.routes.js";

export const organizationRouter = Router();

// All organization routes require authentication
organizationRouter.use(authenticate);

organizationRouter.post("/", create);

organizationRouter.get("/", list);

organizationRouter.get(
  "/:orgId",
  requireMembership,
  getById
);

organizationRouter.patch(
  "/:orgId",
  requireMembership,
  requireAdmin,
  update
);
organizationRouter.use(
  "/:orgId",
  organizationMembershipRouter
);
organizationRouter.use(
  "/:orgId/projecjs",
  projectRouter
);
organizationRouter.use("/:orgId/issues", issueRouter);
organizationRouter.use("/:orgId/dashboard", dashboardRouter);