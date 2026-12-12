import { Router } from "express";

import {
  create,
  list,
  getById,
  update,
} from "../controllers/organization.controller.ts";
import { organizationMembershipRouter } from "./membership.routes.ts";
import { projectRouter } from "./project.routes.ts";
import { authenticate } from "../middleware/auth.middleware.ts";

import {
  requireMembership,
  requireAdmin,
} from "../middleware/membership.middleware.ts";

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
  "/:orgId/projects",
  projectRouter
);