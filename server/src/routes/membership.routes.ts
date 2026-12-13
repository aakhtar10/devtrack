import { Router } from "express";

import {
  invite,
  getMembers,
  getOrganizationInvitations,
  getMyInvitations,
  accept,
  decline,
  cancel,
} from "../controllers/membership.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

import {
  requireMembership,
  requireAdmin,
} from "../middlewares/membership.middleware.js";

export const organizationMembershipRouter = Router({
  mergeParams: true,
});

export const invitationRouter = Router();

// Organization membership routes

organizationMembershipRouter.get(
  "/members",
  requireMembership,
  getMembers
);

organizationMembershipRouter.post(
  "/invitations",
  requireMembership,
  requireAdmin,
  invite
);

organizationMembershipRouter.get(
  "/invitations",
  requireMembership,
  requireAdmin,
  getOrganizationInvitations
);

organizationMembershipRouter.delete(
  "/invitations/:membershipId",
  requireMembership,
  requireAdmin,
  cancel
);

// Personal invitation routes

invitationRouter.use(authenticate);

invitationRouter.get("/", getMyInvitations);

invitationRouter.post(
  "/:membershipId/accept",
  accept
);

invitationRouter.delete(
  "/:membershipId",
  decline
);