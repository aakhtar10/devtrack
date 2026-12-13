import type {
  OrganizationRole,
  MembershipStatus,
} from "@/features/organizations/types/organization.types";

import type { User } from "@/features/auth/types/auth.types";

export type MembershipUser = Pick<
  User,
  "id" | "name" | "email"
>;

export interface Membership {
  id: string;
  organizationId: string;
  userId: string;
  user: MembershipUser;
  role: OrganizationRole;
  status: MembershipStatus;
  invitedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Invitation {
  id: string;

  organization: {
    id: string;
    name: string;
    description?: string;
  };

  role: OrganizationRole;
  status: "pending";
  invitedBy: string | null;
  createdAt: string;
}

export interface InviteMemberInput {
  email: string;
  role?: OrganizationRole;
}

export interface UpdateMembershipRoleInput {
  role: OrganizationRole;
}