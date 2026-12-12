import { Schema, model, type InferSchemaType } from "mongoose";

export const MEMBERSHIP_ROLES = ["admin", "member"] as const;

export const MEMBERSHIP_STATUSES = ["pending", "active"] as const;

const membershipSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      immutable: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    role: {
      type: String,
      enum: [...MEMBERSHIP_ROLES],
      required: true,
      default: "member",
    },

    status: {
      type: String,
      enum: [...MEMBERSHIP_STATUSES],
      required: true,
      default: "pending",
    },

    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      immutable: true,
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index(
  { organization: 1, user: 1 },
  { unique: true }
);

membershipSchema.index({ user: 1, status: 1 });

export type Membership = InferSchemaType<
  typeof membershipSchema
>;

export const MembershipModel = model(
  "Membership",
  membershipSchema
);