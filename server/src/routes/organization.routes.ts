import { Router } from "express";

import {
  create,
  list,
  getById,
  update,
} from "../controllers/organization.controller.js";
import { organizationMembershipRouter } from "./membership.routes.js";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  requireMembership,
  requireAdmin,
} from "../middleware/membership.middleware.js";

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