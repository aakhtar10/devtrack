import mongoose, { type Types } from "mongoose";

import { OrganizationModel } from "../models/organization.model.js";
import { MembershipModel } from "../models/membership.model.js";

import type {
  CreateOrganizationInput,
  UpdateOrganizationInput,
} from "../validators/organization.validator.js";

import { AppError } from "../utils/app-error.js";

const toPublicOrganization = (organization: {
  _id: Types.ObjectId;
  name: string;
  description?: string | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}) => ({
  id: organization._id.toString(),
  name: organization.name,
  description: organization.description ?? "",
  createdBy: organization.createdBy.toString(),
  createdAt: organization.createdAt,
  updatedAt: organization.updatedAt,
});

export const createOrganization = async (
  userId: string,
  input: CreateOrganizationInput
) => {
  return mongoose.connection.transaction(async (session) => {
    const organization = new OrganizationModel({
      name: input.name,
      description: input.description,
      createdBy: userId,
    });

    await organization.save({ session });

    const membership = new MembershipModel({
      organization: organization._id,
      user: userId,
      role: "admin",
      status: "active",
    });

    await membership.save({ session });

    return {
      ...toPublicOrganization(organization),
      role: "admin",
    };
  });
};

export const listOrganizations = async (userId: string) => {
  const memberships = await MembershipModel.find({
    user: userId,
    status: "active",
  });

  const organizationIds = memberships.map(
    (membership) => membership.organization
  );

  const organizations = await OrganizationModel.find({
    _id: { $in: organizationIds },
  }).sort({ updatedAt: -1 });

  const roles = new Map(
    memberships.map((membership) => [
      membership.organization.toString(),
      membership.role,
    ])
  );

  return organizations.map((organization) => ({
    ...toPublicOrganization(organization),
    role: roles.get(organization._id.toString()),
  }));
};

export const getOrganization = async (
  organizationId: string
) => {
  const organization = await OrganizationModel.findById(
    organizationId
  );

  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  return toPublicOrganization(organization);
};

export const updateOrganization = async (
  organizationId: string,
  input: UpdateOrganizationInput
) => {
  const organization = await OrganizationModel.findByIdAndUpdate(
    organizationId,
    {
      $set: input,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  return toPublicOrganization(organization);
};