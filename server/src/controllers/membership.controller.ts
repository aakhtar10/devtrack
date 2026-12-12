import type { RequestHandler, Response } from "express";

import {
  inviteMemberSchema,
  membershipIdSchema,
} from "../validators/membership.validator.js";

import {
  inviteMember,
  listMembers,
  listOrganizationInvitations,
  listMyInvitations,
  acceptInvitation,
  declineInvitation,
  cancelInvitation,
} from "../services/membership.service.js";

import { AppError } from "../utils/app-error.js";

const getUserId = (res: Response): string => {
  const userId: unknown = res.locals.userId;

  if (typeof userId !== "string") {
    throw new AppError("Authentication required", 401);
  }

  return userId;
};

const getOrganizationId = (res: Response): string => {
  const organizationId: unknown = res.locals.organizationId;

  if (typeof organizationId !== "string") {
    throw new AppError("Organization access required", 403);
  }

  return organizationId;
};

// Invite a registered developer
export const invite: RequestHandler = async (req, res) => {
  const userId = getUserId(res);
  const organizationId = getOrganizationId(res);

  const input = inviteMemberSchema.parse(req.body);

  const invitation = await inviteMember(
    organizationId,
    userId,
    input
  );

  res.status(201).json({
    success: true,
    message: "Invitation sent successfully",
    data: invitation,
  });
};

// List active organization members
export const getMembers: RequestHandler = async (_req, res) => {
  const organizationId = getOrganizationId(res);

  const members = await listMembers(organizationId);

  res.status(200).json({
    success: true,
    message: "Members retrieved successfully",
    data: members,
  });
};

// List pending organization invitations
export const getOrganizationInvitations: RequestHandler = async (
  _req,
  res
) => {
  const organizationId = getOrganizationId(res);

  const invitations = await listOrganizationInvitations(
    organizationId
  );

  res.status(200).json({
    success: true,
    message: "Organization invitations retrieved successfully",
    data: invitations,
  });
};

// List invitations received by the authenticated user
export const getMyInvitations: RequestHandler = async (
  _req,
  res
) => {
  const userId = getUserId(res);

  const invitations = await listMyInvitations(userId);

  res.status(200).json({
    success: true,
    message: "Invitations retrieved successfully",
    data: invitations,
  });
};

// Accept invitation
export const accept: RequestHandler = async (req, res) => {
  const userId = getUserId(res);

  const membershipId = membershipIdSchema.parse(
    req.params.membershipId
  );

  const membership = await acceptInvitation(
    membershipId,
    userId
  );

  res.status(200).json({
    success: true,
    message: "Invitation accepted successfully",
    data: membership,
  });
};

// Decline invitation
export const decline: RequestHandler = async (req, res) => {
  const userId = getUserId(res);

  const membershipId = membershipIdSchema.parse(
    req.params.membershipId
  );

  const result = await declineInvitation(
    membershipId,
    userId
  );

  res.status(200).json({
    success: true,
    message: "Invitation declined successfully",
    data: result,
  });
};

// Admin cancels pending invitation
export const cancel: RequestHandler = async (req, res) => {
  const organizationId = getOrganizationId(res);

  const membershipId = membershipIdSchema.parse(
    req.params.membershipId
  );

  const result = await cancelInvitation(
    organizationId,
    membershipId
  );

  res.status(200).json({
    success: true,
    message: "Invitation cancelled successfully",
    data: result,
  });
};