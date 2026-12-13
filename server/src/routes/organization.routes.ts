import { Router } from "express";

import {
  create,
  list,
  getById,
  update,
} from "../controllers/organization.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

import {
  requireMembership,
  requireAdmin,
} from "../middlewares/membership.middleware.js";

import {
  organizationMembershipRouter,
} from "./membership.routes.js";

import { projectRouter } from "./project.routes.js";

import issueRouter from "./issue.routes.js";
import dashboardRouter from "./dashboard.routes.js";

export const organizationRouter = Router();

// Authentication
organizationRouter.use(authenticate);

// Organization routes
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

// Project routes
organizationRouter.use(
  "/:orgId/projects",
  projectRouter
);

// Issue routes
organizationRouter.use(
  "/:orgId/issues",
  issueRouter
);

// Dashboard routes
organizationRouter.use(
  "/:orgId/dashboard",
  dashboardRouter
);

// Membership routes
organizationRouter.use(
  "/:orgId",
  organizationMembershipRouter
);