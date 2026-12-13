import { Router } from "express";

import * as issueController from "../controllers/issue.controller.js";

import { requireMembership } from "../middlewares/membership.middleware.js";

const issueRouter = Router({ mergeParams: true });

issueRouter.use(requireMembership);

issueRouter
  .route("/")
  .post(issueController.create)
  .get(issueController.list);

issueRouter
  .route("/:issueId")
  .get(issueController.getById)
  .patch(issueController.update)
  .delete(issueController.remove);

export default issueRouter;