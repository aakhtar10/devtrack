import { api } from "@/lib/api";

import type { ApiResponse } from "@/types/api.types";

import type {
  Membership,
  MembershipUser,
  Invitation,
  InviteMemberInput,
} from "../types/membership.types";

type MembershipResponseData = Omit<Membership, "user"> & {
  user?: MembershipUser;
  organization?: Invitation["organization"];
};

type DeleteMembershipResponse = {
  id: string;
};

// Get active organization members
export async function getMembers(
  organizationId: string
): Promise<Membership[]> {
  const response = await api.get<
    ApiResponse<Membership[]>
  >(`/organizations/${organizationId}/members`);

  return response.data.data;
}

// Invite a developer
export async function inviteMember(
  organizationId: string,
  input: InviteMemberInput
): Promise<MembershipResponseData> {
  const response = await api.post<
    ApiResponse<MembershipResponseData>
  >(`/organizations/${organizationId}/invitations`, {
    email: input.email,
  });

  return response.data.data;
}

// Get pending invitations sent by an organization
export async function getOrganizationInvitations(
  organizationId: string
): Promise<Membership[]> {
  const response = await api.get<
    ApiResponse<Membership[]>
  >(`/organizations/${organizationId}/invitations`);

  return response.data.data;
}

// Cancel a sent invitation
export async function cancelInvitation(
  organizationId: string,
  membershipId: string
): Promise<DeleteMembershipResponse> {
  const response = await api.delete<
    ApiResponse<DeleteMembershipResponse>
  >(
    `/organizations/${organizationId}/invitations/${membershipId}`
  );

  return response.data.data;
}

// Get invitations received by the authenticated user
export async function getMyInvitations(): Promise<
  Invitation[]
> {
  const response = await api.get<
    ApiResponse<Invitation[]>
  >("/invitations");

  return response.data.data;
}

// Accept an invitation
export async function acceptInvitation(
  membershipId: string
): Promise<MembershipResponseData> {
  const response = await api.post<
    ApiResponse<MembershipResponseData>
  >(`/invitations/${membershipId}/accept`);

  return response.data.data;
}

// Decline an invitation
export async function declineInvitation(
  membershipId: string
): Promise<DeleteMembershipResponse> {
  const response = await api.delete<
    ApiResponse<DeleteMembershipResponse>
  >(`/invitations/${membershipId}`);

  return response.data.data;
}