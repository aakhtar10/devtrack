import { Router } from "express";

import {
  create,
  list,
  getById,
  update,
  remove,
} from "../controllers/project.controller.js";

import {
  requireMembership,
  requireAdmin,
} from "../middlewares/membership.middleware.js";

export const projectRouter = Router({
  mergeParams: true,
});

// All project routes require active organization membership
projectRouter.use(requireMembership);

// Create project — admin only
projectRouter.post("/", requireAdmin, create);

// List organization projects
projectRouter.get("/", list);

// Retrieve project details
projectRouter.get("/:projectId", getById);

// Update project — admin only
projectRouter.patch(
  "/:projectId",
  requireAdmin,
  update
);

// Delete project — admin only
projectRouter.delete(
  "/:projectId",
  requireAdmin,
  remove
);