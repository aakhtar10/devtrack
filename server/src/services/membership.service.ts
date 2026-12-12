import type { Types } from "mongoose";

import { MembershipModel } from "../models/membership.model.js";
import { UserModel } from "../models/user.model.js";
import "../models/organization.model.js";

import type {
  InviteMemberInput,
} from "../validators/membership.validator.js";

import { AppError } from "../utils/app-error.js";

type PopulatedUser = {
  _id: Types.ObjectId;
  name: string;
  email: string;
};

type PopulatedOrganization = {
  _id: Types.ObjectId;
  name: string;
  description?: string;
};

const membershipDetails = (membership: {
  _id: Types.ObjectId;
  role: string;
  status: string;
  invitedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: membership._id.toString(),
  role: membership.role,
  status: membership.status,
  invitedBy: membership.invitedBy?.toString() ?? null,
  createdAt: membership.createdAt,
  updatedAt: membership.updatedAt,
});

// Invite a registered developer
export const inviteMember = async (
  organizationId: string,
  inviterId: string,
  input: InviteMemberInput
) => {
  const user = await UserModel.findOne({
    email: input.email,
  });

  if (!user) {
    throw new AppError("Registered user not found", 404);
  }

  const existingMembership = await MembershipModel.exists({
    organization: organizationId,
    user: user._id,
  });

  if (existingMembership) {
    throw new AppError(
      "User already has an active or pending membership",
      409
    );
  }

  try {
    const membership = await MembershipModel.create({
      organization: organizationId,
      user: user._id,
      role: "member",
      status: "pending",
      invitedBy: inviterId,
    });

    return {
      ...membershipDetails(membership),
      organizationId,
      userId: user._id.toString(),
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    };
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Membership already exists", 409);
    }

    throw error;
  }
};

// Shared helper for listing organization memberships
const listOrganizationMemberships = async (
  organizationId: string,
  status: "active" | "pending"
) => {
  const memberships = await MembershipModel.find({
    organization: organizationId,
    status,
  })
    .populate<{ user: PopulatedUser | null }>(
      "user",
      "name email"
    )
    .sort({ createdAt: -1 });

  return memberships.map((membership) => ({
    ...membershipDetails(membership),
    organizationId: membership.organization.toString(),
    userId: membership.user?._id.toString() ?? null,
    user: membership.user
      ? {
          id: membership.user._id.toString(),
          name: membership.user.name,
          email: membership.user.email,
        }
      : null,
  }));
};

// List active organization members
export const listMembers = async (organizationId: string) => {
  return listOrganizationMemberships(organizationId, "active");
};

// List pending organization invitations
export const listOrganizationInvitations = async (
  organizationId: string
) => {
  return listOrganizationMemberships(organizationId, "pending");
};

// List invitations received by the authenticated user
export const listMyInvitations = async (userId: string) => {
  const invitations = await MembershipModel.find({
    user: userId,
    status: "pending",
  })
    .populate<{ organization: PopulatedOrganization | null }>(
      "organization",
      "name description"
    )
    .sort({ createdAt: -1 });

  return invitations.map((invitation) => ({
    ...membershipDetails(invitation),
    userId: invitation.user.toString(),
    organizationId:
      invitation.organization?._id.toString() ?? null,
    organization: invitation.organization
      ? {
          id: invitation.organization._id.toString(),
          name: invitation.organization.name,
          description: invitation.organization.description ?? "",
        }
      : null,
  }));
};

// Accept an invitation
export const acceptInvitation = async (
  membershipId: string,
  userId: string
) => {
  const membership = await MembershipModel.findOneAndUpdate(
    {
      _id: membershipId,
      user: userId,
      status: "pending",
    },
    {
      $set: { status: "active" },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!membership) {
    throw new AppError("Pending invitation not found", 404);
  }

  return {
    ...membershipDetails(membership),
    organizationId: membership.organization.toString(),
    userId: membership.user.toString(),
  };
};

// Decline an invitation
export const declineInvitation = async (
  membershipId: string,
  userId: string
) => {
  const membership = await MembershipModel.findOneAndDelete({
    _id: membershipId,
    user: userId,
    status: "pending",
  });

  if (!membership) {
    throw new AppError("Pending invitation not found", 404);
  }

  return {
    id: membership._id.toString(),
  };
};

// Admin cancels a pending invitation
export const cancelInvitation = async (
  organizationId: string,
  membershipId: string
) => {
  const membership = await MembershipModel.findOneAndDelete({
    _id: membershipId,
    organization: organizationId,
    status: "pending",
  });

  if (!membership) {
    throw new AppError("Pending invitation not found", 404);
  }

  return {
    id: membership._id.toString(),
  };
};