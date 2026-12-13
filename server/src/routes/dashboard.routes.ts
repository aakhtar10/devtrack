import { Router } from "express";

import * as dashboardController from "../controllers/dashboard.controller.js";

import { requireMembership } from "../middlewares/membership.middleware.js";

const dashboardRouter = Router({ mergeParams: true });

dashboardRouter.use(requireMembership);

dashboardRouter.get("/", dashboardController.getStats);

export default dashboardRouter;